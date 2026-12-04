export const ADMIN_CATEGORIES_QUERY_KEY = ["admin", "categories"];

export function getAdminCategoriesQueryKey(filters) {
  return [...ADMIN_CATEGORIES_QUERY_KEY, filters];
}
