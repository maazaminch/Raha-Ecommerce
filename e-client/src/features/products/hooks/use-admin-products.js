import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productServices } from "@/features/products/api/product-service";
import {
  ADMIN_PRODUCTS_QUERY_KEY,
  getAdminProductQueryKey,
  getAdminProductsQueryKey,
} from "@/features/products/lib/product-query-keys";

export function useAdminProducts(filters) {
  return useQuery({
    queryKey: getAdminProductsQueryKey(filters),
    queryFn: () => productServices.getAdminProducts(filters),
    meta: { skipGlobalErrorToast: true },
  });
}

export function useAdminProduct(productId) {
  return useQuery({
    queryKey: getAdminProductQueryKey(productId),
    queryFn: () => productServices.getAdminProductById(productId),
    enabled: Boolean(productId),
    meta: { skipGlobalErrorToast: true },
  });
}

export function useAdminProductMutations() {
  const queryClient = useQueryClient();
  const invalidateProducts = () =>
    queryClient.invalidateQueries({ queryKey: ADMIN_PRODUCTS_QUERY_KEY });

  const saveProduct = useMutation({
    mutationFn: async ({ productId, data, files = [] }) => {
      const uploadedMedia = files.length
        ? await productServices.uploadAdminProductMedia(files)
        : [];
      const productData = { ...data };

      if (files.length || productData.upload) {
        productData.upload = [...(productData.upload ?? []), ...uploadedMedia];
      }

      return productId
        ? productServices.updateAdminProduct({ productId, data: productData })
        : productServices.createAdminProduct(productData);
    },
    meta: {
      skipGlobalErrorToast: true,
      successMessage: "Product saved successfully.",
    },
    onSuccess: invalidateProducts,
  });

  const toggleProduct = useMutation({
    mutationFn: productServices.toggleAdminProduct,
    meta: { successMessage: "Product status updated successfully." },
    onSuccess: invalidateProducts,
  });

  const generateDescription = useMutation({
    mutationFn: productServices.generateDescription,
    meta: { skipGlobalErrorToast: true },
  });

  return { saveProduct, toggleProduct, generateDescription };
}
