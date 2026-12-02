import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(1, "Category name is required")
  .max(100, "Category name must be 100 characters or fewer")

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Category slug is required")
  .max(120, "Category slug must be 120 characters or fewer")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers, and single hyphens"
  )

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description must be 2000 characters or fewer")
  .nullable()

const parentIdSchema = z
  .string()
  .uuid("Parent category ID must be a UUID")
  .nullable()

const activeFilterSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true")

const parentFilterSchema = z.preprocess(
  (value) => (value === "root" ? null : value),
  z.string().uuid("Parent category ID must be a UUID, or use 'root'").nullable()
)

export const createCategorySchema = z
  .object({
    name: nameSchema,
    description: descriptionSchema.optional(),
    parentId: parentIdSchema.optional(),
  })
  .strict()

export const updateCategorySchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
    parentId: parentIdSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one category field must be provided",
  })

export const categoryIdParamsSchema = z
  .object({
    categoryId: z.string().uuid("Category ID must be a UUID"),
  })
  .strict()

export const categorySlugParamsSchema = z
  .object({
    slug: slugSchema,
  })
  .strict()

export const adminCategoryListQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    isActive: activeFilterSchema.optional(),
    parentId: parentFilterSchema.optional(),
  })
  .strict()
