import { Op } from "sequelize";
import {
    CartItem,
    Category,
    Order,
    OrderItem,
    Payment,
    Product,
    ProductVariant,
    User,
    sequelize,
} from "../../models/index.js";
import ApiError from "../../utils/apiError.js";

class OrderService {
    static #orderIncludes = (includeUser = false) => [
        ...(includeUser
            ? [
                  {
                      model: User,
                      as: "user",
                      attributes: ["id", "name", "email", "contact"],
                  },
              ]
            : []),
        { model: OrderItem, as: "items" },
        { model: Payment, as: "payments" },
    ];

    static createOrder = async (owner, data) =>
        sequelize.transaction(async (transaction) => {
            const cartItems = await CartItem.findAll({
                where: {
                    userId: owner.userId ?? null,
                    guestSessionId: owner.guestSessionId ?? null,
                },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (cartItems.length === 0) {
                throw new ApiError(400, "Your cart is empty");
            }

            const orderItems = [];
            let subtotalCents = 0;

            for (const cartItem of cartItems) {
                const variant = await ProductVariant.findByPk(
                    cartItem.productVariantId,
                    {
                        include: [
                            {
                                model: Product,
                                as: "product",
                                required: true,
                                include: [
                                    {
                                        model: Category,
                                        as: "category",
                                        required: true,
                                    },
                                ],
                            },
                        ],
                        transaction,
                        lock: transaction.LOCK.UPDATE,
                    }
                );

                if (!variant) {
                    throw new ApiError(409, "A cart item is no longer available");
                }

                const product = variant.product;
                const category = product?.category;
                if (!variant.isActive || !product?.isActive || !category?.isActive) {
                    throw new ApiError(409, "A cart item is no longer available");
                }

                if (category.parentId) {
                    const parentCategory = await Category.findOne({
                        where: {
                            id: category.parentId,
                            isActive: true,
                            parentId: null,
                        },
                        transaction,
                    });
                    if (!parentCategory) {
                        throw new ApiError(
                            409,
                            "A cart item's category is no longer available"
                        );
                    }
                }

                if (cartItem.quantity > variant.stock) {
                    throw new ApiError(
                        409,
                        "A cart item's quantity exceeds available stock"
                    );
                }

                const unitPriceCents = Math.round(Number(variant.price) * 100);
                const lineTotalCents = unitPriceCents * cartItem.quantity;
                subtotalCents += lineTotalCents;

                if (!Number.isSafeInteger(subtotalCents) || subtotalCents > 9999999999) {
                    throw new ApiError(400, "Order total is too large");
                }

                orderItems.push({
                    productVariantId: variant.id,
                    variantSku: variant.sku,
                    variantAttributes: variant.variantAttributes,
                    productName: product.name,
                    unitPrice: (unitPriceCents / 100).toFixed(2),
                    quantity: cartItem.quantity,
                });

                await variant.update(
                    { stock: variant.stock - cartItem.quantity },
                    { transaction }
                );
            }

            const shippingCents = 20000;
            const totalCents = subtotalCents + shippingCents;
            if (!Number.isSafeInteger(totalCents) || totalCents > 9999999999) {
                throw new ApiError(400, "Order total is too large");
            }

            const orderTotal = (totalCents / 100).toFixed(2);
            const order = await Order.create(
                {
                    userId: owner.userId ?? null,
                    customerName: data.customerName,
                    customerEmail: data.customerEmail,
                    customerContact: data.customerContact,
                    paymentMethod: data.paymentMethod,
                    subtotalAmount: (subtotalCents / 100).toFixed(2),
                    shippingAmount: (shippingCents / 100).toFixed(2),
                    taxAmount: "0.00",
                    discountAmount: "0.00",
                    totalAmount: orderTotal,
                    currency: "PKR",
                    shippingAddress: data.shippingAddress,
                },
                { transaction }
            );

            await OrderItem.bulkCreate(
                orderItems.map((item) => ({ ...item, orderId: order.id })),
                { transaction, validate: true }
            );

            await Payment.create(
                {
                    orderId: order.id,
                    provider: "cash_on_delivery",
                    status: "pending",
                    amount: orderTotal,
                    currency: order.currency,
                },
                { transaction }
            );

            await CartItem.destroy({
                where: {
                    userId: owner.userId ?? null,
                    guestSessionId: owner.guestSessionId ?? null,
                },
                transaction,
            });

            return Order.findByPk(order.id, {
                include: OrderService.#orderIncludes(),
                transaction,
            });
        });

    static getCustomerOrders = async (userId, { page, limit, status }) => {
        const { count, rows } = await Order.findAndCountAll({
            where: { userId, ...(status ? { status } : {}) },
            include: OrderService.#orderIncludes(),
            distinct: true,
            order: [["createdAt", "DESC"]],
            limit,
            offset: (page - 1) * limit,
        });

        return {
            orders: rows,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        };
    };

    static getCustomerOrder = async (userId, orderId) => {
        const order = await Order.findOne({
            where: { id: orderId, userId },
            include: OrderService.#orderIncludes(),
        });
        if (!order) {
            throw new ApiError(404, "Order not found");
        }

        return order;
    };

    static getAdminOrders = async ({ page, limit, status }) => {
        const { count, rows } = await Order.findAndCountAll({
            where: status ? { status } : {},
            include: OrderService.#orderIncludes(true),
            distinct: true,
            order: [["createdAt", "DESC"]],
            limit,
            offset: (page - 1) * limit,
        });

        return {
            orders: rows,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        };
    };

    static getAdminOrder = async (orderId) => {
        const order = await Order.findByPk(orderId, {
            include: OrderService.#orderIncludes(true),
        });
        if (!order) {
            throw new ApiError(404, "Order not found");
        }

        return order;
    };

    static updateOrderStatus = async (
        orderId,
        status,
        cancellationReason
    ) =>
        sequelize.transaction(async (transaction) => {
            const order = await Order.findByPk(orderId, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!order) {
                throw new ApiError(404, "Order not found");
            }

            const allowedTransitions = {
                pending: ["processing", "cancelled"],
                paid: ["processing"],
                processing: ["shipped", "cancelled"],
                shipped: ["delivered"],
                delivered: [],
                cancelled: [],
            };

            if (!allowedTransitions[order.status].includes(status)) {
                throw new ApiError(
                    409,
                    `Cannot change order status from ${order.status} to ${status}`
                );
            }

            if (status === "cancelled") {
                const orderItems = await OrderItem.findAll({
                    where: { orderId },
                    transaction,
                });

                for (const item of orderItems) {
                    if (!item.productVariantId) {
                        continue;
                    }

                    const variant = await ProductVariant.findByPk(
                        item.productVariantId,
                        {
                            transaction,
                            lock: transaction.LOCK.UPDATE,
                        }
                    );
                    if (variant) {
                        await variant.update(
                            { stock: variant.stock + item.quantity },
                            { transaction }
                        );
                    }
                }

                await Payment.update(
                    { status: "cancelled" },
                    {
                        where: { orderId, status: "pending" },
                        transaction,
                    }
                );
            }

            await order.update(
                {
                    status,
                    cancelledAt: status === "cancelled" ? new Date() : null,
                    cancellationReason:
                        status === "cancelled" ? cancellationReason ?? null : null,
                },
                { transaction }
            );

            return Order.findByPk(orderId, {
                include: OrderService.#orderIncludes(true),
                transaction,
            });
        });

    static collectCashOnDeliveryPayment = async (orderId) =>
        sequelize.transaction(async (transaction) => {
            const order = await Order.findByPk(orderId, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!order) {
                throw new ApiError(404, "Order not found");
            }

            if (
                order.paymentMethod !== "cash_on_delivery" ||
                !["shipped", "delivered"].includes(order.status)
            ) {
                throw new ApiError(
                    409,
                    "Cash can only be collected for a shipped or delivered COD order"
                );
            }

            const payment = await Payment.findOne({
                where: { orderId, provider: "cash_on_delivery" },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!payment) {
                throw new ApiError(404, "COD payment not found");
            }
            if (payment.status !== "pending") {
                throw new ApiError(409, "COD payment is not pending");
            }

            await payment.update(
                { status: "succeeded", paidAt: new Date() },
                { transaction }
            );

            return Order.findByPk(orderId, {
                include: OrderService.#orderIncludes(true),
                transaction,
            });
        });
}

export default OrderService;
