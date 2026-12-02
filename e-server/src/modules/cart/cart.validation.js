import { z } from "zod";

const quantitySchema = z
    .number()
    .int()
    .min(1, "Quantity must be at least 1")
    .max(2147483647, "Quantity is too large");

export const addCartItemSchema = z
    .object({
        productVariantId: z.string().uuid("Product variant ID must be a UUID"),
        quantity: quantitySchema.default(1),
    })
    .strict();

export const updateCartItemSchema = z
    .object({
        quantity: quantitySchema,
    })
    .strict();

export const cartItemIdParamsSchema = z
    .object({
        cartItemId: z.string().uuid("Cart item ID must be a UUID"),
    })
    .strict();
