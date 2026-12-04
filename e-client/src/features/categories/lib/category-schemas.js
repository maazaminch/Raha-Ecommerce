import { z } from "zod";

export const adminCategoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(100, "Category name must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or fewer")
    .transform((description) => description || null),
  parentId: z
    .string()
    .uuid("Choose a valid parent category")
    .or(z.literal(""))
    .transform((parentId) => parentId || null),
});
