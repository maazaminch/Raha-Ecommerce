import { UniqueConstraintError } from "sequelize";
import {
    CartItem,
    Category,
    Product,
    ProductVariant,
    sequelize,
} from "../../models/index.js";
import ApiError from "../../utils/apiError.js";
import GuestSessionService from "./guest-session.services.js";

const cartItemIncludes = () => [
    {
        model: ProductVariant,
        as: "variant",
        include: [
            {
                model: Product,
                as: "product",
                include: [{ model: Category, as: "category" }],
            },
        ],
    },
];

const cartOwnerWhere = ({ userId, guestSessionId }) => ({
    userId: userId ?? null,
    guestSessionId: guestSessionId ?? null,
});

const assertVariantAvailable = async (variant, transaction) => {
    if (!variant.isActive) {
        throw new ApiError(409, "Product variant is not available");
    }

    const product = await Product.findByPk(variant.productId, { transaction });
    if (!product || !product.isActive) {
        throw new ApiError(409, "Product is not available");
    }

    const category = await Category.findByPk(product.categoryId, {
        transaction,
    });
    if (!category || !category.isActive) {
        throw new ApiError(409, "Product category is not available");
    }

    if (category.parentId) {
        const parentCategory = await Category.findByPk(category.parentId, {
            transaction,
        });
        if (
            !parentCategory ||
            !parentCategory.isActive ||
            parentCategory.parentId
        ) {
            throw new ApiError(409, "Product category is not available");
        }
    }

    return variant;
};

const getPurchasableVariant = async (productVariantId, transaction) => {
    const variant = await ProductVariant.findByPk(productVariantId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
    });
    if (!variant) {
        throw new ApiError(404, "Product variant not found");
    }

    return assertVariantAvailable(variant, transaction);
};

const findCartItem = (owner, cartItemId, transaction) =>
    CartItem.findOne({
        where: { id: cartItemId, ...cartOwnerWhere(owner) },
        include: cartItemIncludes(),
        transaction,
    });

class CartService {
    static mergeGuestCart = async (userId, rawGuestToken) => {
        if (!rawGuestToken) {
            return false;
        }

        return sequelize.transaction(async (transaction) => {
            const guestSession = await GuestSessionService.findActiveSession(
                rawGuestToken,
                transaction,
            );
            if (!guestSession) {
                return false;
            }

            const guestItems = await CartItem.findAll({
                where: { guestSessionId: guestSession.id },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            for (const guestItem of guestItems) {
                const variant = await ProductVariant.findByPk(
                    guestItem.productVariantId,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE,
                    }
                );
                const accountItem = await CartItem.findOne({
                    where: {
                        userId,
                        guestSessionId: null,
                        productVariantId: guestItem.productVariantId,
                    },
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });

                if (!variant) {
                    await guestItem.destroy({ transaction });
                    continue;
                }

                const mergedQuantity = Math.min(
                    (accountItem?.quantity ?? 0) + guestItem.quantity,
                    variant.stock
                );

                if (accountItem) {
                    if (mergedQuantity > 0) {
                        await accountItem.update(
                            { quantity: mergedQuantity },
                            { transaction }
                        );
                    } else {
                        await accountItem.destroy({ transaction });
                    }
                    await guestItem.destroy({ transaction });
                } else if (mergedQuantity > 0) {
                    await guestItem.update(
                        {
                            userId,
                            guestSessionId: null,
                            quantity: mergedQuantity,
                        },
                        { transaction }
                    );
                } else {
                    await guestItem.destroy({ transaction });
                }
            }

            await guestSession.destroy({ transaction });
            return true;
        });
    };

    static getCart = async (owner) =>
        CartItem.findAll({
            where: cartOwnerWhere(owner),
            include: cartItemIncludes(),
            order: [["createdAt", "ASC"]],
        });

    static addItem = async (owner, { productVariantId, quantity }) => {
        try {
            return await sequelize.transaction(async (transaction) => {
                const variant = await getPurchasableVariant(
                    productVariantId,
                    transaction
                );
                const cartItem = await CartItem.findOne({
                    where: {
                        ...cartOwnerWhere(owner),
                        productVariantId,
                    },
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });
                const nextQuantity = (cartItem?.quantity ?? 0) + quantity;

                if (nextQuantity > variant.stock) {
                    throw new ApiError(
                        409,
                        "Requested quantity exceeds available stock"
                    );
                }

                let cartItemId = cartItem?.id;
                if (cartItem) {
                    await cartItem.update(
                        { quantity: nextQuantity },
                        { transaction }
                    );
                } else {
                    const createdItem = await CartItem.create(
                        {
                            ...cartOwnerWhere(owner),
                            productVariantId,
                            quantity,
                        },
                        { transaction }
                    );
                    cartItemId = createdItem.id;
                }

                return findCartItem(owner, cartItemId, transaction);
            });
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                throw new ApiError(
                    409,
                    "Cart item changed concurrently; please retry"
                );
            }
            throw error;
        }
    };

    static updateItemQuantity = async (owner, cartItemId, quantity) =>
        sequelize.transaction(async (transaction) => {
            const existingItem = await CartItem.findOne({
                where: { id: cartItemId, ...cartOwnerWhere(owner) },
                attributes: ["id", "productVariantId"],
                transaction,
            });
            if (!existingItem) {
                throw new ApiError(404, "Cart item not found");
            }

            const variant = await ProductVariant.findByPk(
                existingItem.productVariantId,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                }
            );
            if (!variant) {
                throw new ApiError(404, "Product variant not found");
            }

            const cartItem = await CartItem.findOne({
                where: { id: cartItemId, ...cartOwnerWhere(owner) },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!cartItem) {
                throw new ApiError(404, "Cart item not found");
            }

            if (quantity > cartItem.quantity) {
                await assertVariantAvailable(variant, transaction);
                if (quantity > variant.stock) {
                    throw new ApiError(
                        409,
                        "Requested quantity exceeds available stock"
                    );
                }
            }

            await cartItem.update({ quantity }, { transaction });
            return findCartItem(owner, cartItemId, transaction);
        });

    static removeItem = async (owner, cartItemId) => {
        const deletedCount = await CartItem.destroy({
            where: { id: cartItemId, ...cartOwnerWhere(owner) },
        });
        if (deletedCount === 0) {
            throw new ApiError(404, "Cart item not found");
        }
    };

    static clearCart = async (owner) =>
        CartItem.destroy({
            where: cartOwnerWhere(owner),
        });
}

export default CartService;
