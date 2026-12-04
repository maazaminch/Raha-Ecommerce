export const CUSTOMER_ORDERS_QUERY_KEY = ["customer-orders"];
export const ADMIN_ORDERS_QUERY_KEY = ["admin", "orders"];

export function getCustomerOrderQueryKey(orderId) {
  return [...CUSTOMER_ORDERS_QUERY_KEY, orderId];
}

export function getAdminOrderQueryKey(orderId) {
  return [...ADMIN_ORDERS_QUERY_KEY, orderId];
}
