import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoryServices } from "@/features/categories/api/category-service";
import {
  ADMIN_CATEGORIES_QUERY_KEY,
  getAdminCategoriesQueryKey,
} from "@/features/categories/lib/category-query-keys";

export function useAdminCategories(filters) {
  return useQuery({
    queryKey: getAdminCategoriesQueryKey(filters),
    queryFn: () => categoryServices.getAdminCategories(filters),
    meta: { skipGlobalErrorToast: true },
  });
}

export function useAdminCategoryMutations() {
  const queryClient = useQueryClient();
  const invalidateCategories = () =>
    queryClient.invalidateQueries({ queryKey: ADMIN_CATEGORIES_QUERY_KEY });

  const createCategory = useMutation({
    mutationFn: categoryServices.createCategory,
    meta: { successMessage: "Category created successfully." },
    onSuccess: invalidateCategories,
  });

  const updateCategory = useMutation({
    mutationFn: categoryServices.updateCategory,
    meta: { successMessage: "Category updated successfully." },
    onSuccess: invalidateCategories,
  });

  const toggleCategory = useMutation({
    mutationFn: categoryServices.toggleCategory,
    meta: { successMessage: "Category status updated successfully." },
    onSuccess: invalidateCategories,
  });

  return { createCategory, updateCategory, toggleCategory };
}
