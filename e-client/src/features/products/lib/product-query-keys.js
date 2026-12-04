export const ADMIN_PRODUCTS_QUERY_KEY = ["admin", "products"];

export function getAdminProductsQueryKey(filters) {
  return [...ADMIN_PRODUCTS_QUERY_KEY, filters];
}

export function getAdminProductQueryKey(productId) {
  return [...ADMIN_PRODUCTS_QUERY_KEY, "detail", productId];
}
