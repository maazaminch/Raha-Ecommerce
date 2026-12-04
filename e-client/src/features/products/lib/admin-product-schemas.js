import { z } from "zod";

const attributeSchema = z.object({
  key: z.string().trim(),
  value: z.string().trim(),
  valueType: z.enum(["text", "number", "boolean", "json"]),
});

const variantSchema = z
  .object({
    variantId: z.string().uuid().optional(),
    sku: z
      .string()
      .trim()
      .min(2, "SKU must be at least 2 characters")
      .max(64, "SKU must be 64 characters or fewer"),
    price: z.number().finite().min(0, "Price cannot be negative"),
    stock: z.number().int().min(0, "Stock must be a non-negative whole number"),
    isActive: z.boolean(),
    attributes: z.array(attributeSchema),
  })
  .superRefine((variant, context) => {
    const keys = new Set();
    variant.attributes.forEach((attribute, index) => {
      if (!attribute.key && !attribute.value) return;
      if (!attribute.key) {
        context.addIssue({
          code: "custom",
          path: ["attributes", index, "key"],
          message: "Attribute name is required",
        });
        return;
      }
      if (!attribute.value) {
        context.addIssue({
          code: "custom",
          path: ["attributes", index, "value"],
          message: "Attribute value is required",
        });
      }
      if (
        attribute.valueType === "number" &&
        !Number.isFinite(Number(attribute.value))
      ) {
        context.addIssue({
          code: "custom",
          path: ["attributes", index, "value"],
          message: "Enter a valid number",
        });
      }
      if (
        attribute.valueType === "boolean" &&
        !["true", "false"].includes(attribute.value.toLowerCase())
      ) {
        context.addIssue({
          code: "custom",
          path: ["attributes", index, "value"],
          message: "Enter true or false",
        });
      }
      if (attribute.valueType === "json") {
        try {
          JSON.parse(attribute.value);
        } catch {
          context.addIssue({
            code: "custom",
            path: ["attributes", index, "value"],
            message: "Enter valid JSON",
          });
        }
      }
      if (keys.has(attribute.key.toLowerCase())) {
        context.addIssue({
          code: "custom",
          path: ["attributes", index, "key"],
          message: "Attribute names must be unique",
        });
      }
      keys.add(attribute.key.toLowerCase());
    });
  });

export const adminProductFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Product name is required")
      .max(150, "Product name must be 150 characters or fewer"),
    categoryId: z.string().uuid("Choose a category"),
    description: z
      .string()
      .trim()
      .max(10000, "Description must be 10000 characters or fewer")
      .transform((description) => description || null),
    variants: z.array(variantSchema).min(1, "Add at least one variant"),
  })
  .superRefine((product, context) => {
    const skus = new Set();
    product.variants.forEach((variant, index) => {
      const sku = variant.sku.trim().toUpperCase();
      if (skus.has(sku)) {
        context.addIssue({
          code: "custom",
          path: ["variants", index, "sku"],
          message: "Variant SKUs must be unique",
        });
      }
      skus.add(sku);
    });
  });
