import { z } from "zod";

const nameSchema = z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(150, "Product name must be 150 characters or fewer");

const skuSchema = z
    .string()
    .trim()
    .min(2, "SKU must be at least 2 characters")
    .max(64, "SKU must be 64 characters or fewer");

const descriptionSchema = z
    .string()
    .trim()
    .max(10000, "Description must be 10000 characters or fewer")
    .nullable();

const mediaPathSchema = z
    .string()
    .trim()
    .min(1, "Media path or URL cannot be empty")
    .max(500, "Media path or URL must be 500 characters or fewer");

const categoryIdSchema = z.string().uuid("Category ID must be a UUID");
const stockSchema = z.number().int().min(0, "Stock cannot be negative");
const variantAttributesSchema = z.record(z.string(), z.unknown());
const activeFilterSchema = z
    .enum(["true", "false"])
    .transform((value) => value === "true");
const variantFiltersSchema = z.preprocess(
    (value, context) => {
        if (typeof value !== "string") return value;
        if (value.length > 2000) {
            context.addIssue({
                code: "custom",
                message: "Variant filters must be 2000 characters or fewer",
            });
            return z.NEVER;
        }
        try {
            return JSON.parse(value);
        } catch {
            context.addIssue({
                code: "custom",
                message: "Variant filters must be valid JSON",
            });
            return z.NEVER;
        }
    },
    variantAttributesSchema.refine(
        (filters) => Object.keys(filters).length > 0,
        "At least one variant filter is required"
    )
);

const createVariantSchema = z
    .object({
        sku: skuSchema,
        price: z.number().finite().min(0, "Price cannot be negative"),
        stock: stockSchema.default(0),
        variantAttributes: variantAttributesSchema.default({}),
        isActive: z.boolean().optional(),
    })
    .strict();

const hasUniqueVariantSkus = (variants, context) => {
    const seenSkus = new Set();
    variants.forEach((variant, index) => {
        if (variant.sku === undefined) return;
        const sku = variant.sku.trim().toUpperCase();
        if (seenSkus.has(sku)) {
            context.addIssue({
                code: "custom",
                path: [index, "sku"],
                message: "Variant SKUs must be unique",
            });
        }
        seenSkus.add(sku);
    });
};

const createVariantsSchema = z
    .array(createVariantSchema)
    .min(1, "At least one product variant is required")
    .superRefine(hasUniqueVariantSkus);

const updateVariantSchema = z
    .object({
        id: z.string().uuid("Variant ID must be a UUID").optional(),
        sku: skuSchema.optional(),
        price: z.number().finite().min(0, "Price cannot be negative").optional(),
        stock: stockSchema.optional(),
        variantAttributes: variantAttributesSchema.optional(),
        isActive: z.boolean().optional(),
    })
    .strict()
    .superRefine((variant, context) => {
        const fields = Object.keys(variant).filter((field) => field !== "id");
        if (fields.length === 0) {
            context.addIssue({
                code: "custom",
                message: "Provide at least one variant field to update",
            });
        }
        if (!variant.id && (variant.sku === undefined || variant.price === undefined)) {
            context.addIssue({
                code: "custom",
                message: "New variants require a SKU and price",
            });
        }
    });

const updateVariantsSchema = z
    .array(updateVariantSchema)
    .min(1, "Provide at least one variant when updating variants")
    .superRefine((variants, context) => {
        hasUniqueVariantSkus(variants, context);

        const ids = new Set();
        variants.forEach((variant, index) => {
            if (!variant.id) return;
            if (ids.has(variant.id)) {
                context.addIssue({
                    code: "custom",
                    path: [index, "id"],
                    message: "A variant can only be updated once per request",
                });
            }
            ids.add(variant.id);
        });
    });

export const createProductSchema = z
    .object({
        name: nameSchema,
        categoryId: categoryIdSchema,
        description: descriptionSchema.optional(),
        upload: z.array(mediaPathSchema).optional(),
        variants: createVariantsSchema,
    })
    .strict();

export const updateProductSchema = z
    .object({
        name: nameSchema.optional(),
        categoryId: categoryIdSchema.optional(),
        description: descriptionSchema.optional(),
        upload: z.array(mediaPathSchema).optional(),
        variants: updateVariantsSchema.optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one product field must be provided",
    });

export const productDescriptionSchema = z
    .object({
        name: nameSchema,
        category: z.string().trim().max(100).optional(),
        variants: z.array(z.string().trim().max(50)).max(20).default([]),
        draft: z.string().trim().max(2000).default(""),
    })
    .strict();

export const productIdParamsSchema = z
    .object({
        productId: z.string().uuid("Product ID must be a UUID"),
    })
    .strict();

const productListQueryFields = {
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().trim().max(100).optional(),
    categoryId: categoryIdSchema.optional(),
    variantFilters: variantFiltersSchema.optional(),
};

export const productListQuerySchema = z
    .object(productListQueryFields)
    .strict();

export const adminProductListQuerySchema = z
    .object({
        ...productListQueryFields,
        isActive: activeFilterSchema.optional(),
    })
    .strict();
