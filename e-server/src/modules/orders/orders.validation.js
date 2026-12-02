import { z } from "zod";

const shippingAddressSchema = z
    .object({
        addressLine1: z.string().trim().min(1).max(150),
        addressLine2: z.string().trim().max(150).optional(),
        city: z.string().trim().min(1).max(100),
        stateProvince: z.string().trim().max(100).optional(),
        postalCode: z.string().trim().min(1).max(20),
        country: z.string().trim().min(2).max(100),
    })
    .strict();

export const createOrderSchema = z
    .object({
        customerName: z.string().trim().min(1).max(100),
        customerEmail: z
            .string()
            .trim()
            .email()
            .max(254)
            .transform((email) => email.toLowerCase()),
        customerContact: z.string().trim().min(1).max(20),
        shippingAddress: shippingAddressSchema,
        paymentMethod: z.literal("cash_on_delivery"),
    })
    .strict();

export const orderIdParamsSchema = z
    .object({
        orderId: z.string().uuid("Order ID must be a UUID"),
    })
    .strict();

export const orderListQuerySchema = z
    .object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
        status: z
            .enum([
                "pending",
                "paid",
                "processing",
                "shipped",
                "delivered",
                "cancelled",
            ])
            .optional(),
    })
    .strict();

export const updateOrderStatusSchema = z
    .object({
        status: z.enum(["processing", "shipped", "delivered", "cancelled"]),
        cancellationReason: z.string().trim().min(1).max(500).optional(),
    })
    .strict()
    .refine(
        ({ status, cancellationReason }) =>
            status === "cancelled" || cancellationReason === undefined,
        {
            path: ["cancellationReason"],
            message: "Cancellation reason can only be provided when cancelling",
        }
    );
