import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderServices } from "@/features/orders/api/order-service";
import { CART_QUERY_KEY } from "@/features/cart/lib/cart-query-keys";
import {
  ADMIN_ORDERS_QUERY_KEY,
  CUSTOMER_ORDERS_QUERY_KEY,
  getAdminOrderQueryKey,
  getCustomerOrderQueryKey,
} from "@/features/orders/lib/order-query-keys";

export function useCustomerOrders(params = {}, enabled = true) {
  return useQuery({
    queryKey: [...CUSTOMER_ORDERS_QUERY_KEY, params],
    queryFn: () => orderServices.getCustomerOrders(params),
    enabled,
    meta: { skipGlobalErrorToast: true },
  });
}

export function useCustomerOrder(orderId, enabled = true) {
  return useQuery({
    queryKey: getCustomerOrderQueryKey(orderId),
    queryFn: () => orderServices.getCustomerOrder(orderId),
    enabled: Boolean(orderId) && enabled,
    meta: { skipGlobalErrorToast: true },
  });
}

export function useAdminOrders(params = {}) {
  return useQuery({
    queryKey: [...ADMIN_ORDERS_QUERY_KEY, params],
    queryFn: () => orderServices.getAdminOrders(params),
    meta: { skipGlobalErrorToast: true },
  });
}

export function useAdminOrder(orderId) {
  return useQuery({
    queryKey: getAdminOrderQueryKey(orderId),
    queryFn: () => orderServices.getAdminOrder(orderId),
    enabled: Boolean(orderId),
    meta: { skipGlobalErrorToast: true },
  });
}

export function useOrderMutations() {
  const queryClient = useQueryClient();

  const createOrder = useMutation({
    mutationFn: orderServices.createOrder,
    meta: { skipGlobalErrorToast: true },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      await queryClient.invalidateQueries({
        queryKey: CUSTOMER_ORDERS_QUERY_KEY,
      });
    },
  });

  const updateOrderStatus = useMutation({
    mutationFn: orderServices.updateAdminOrderStatus,
    meta: { successMessage: "Order status updated." },
    onSuccess: async (order) => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
      await queryClient.setQueryData(
        getAdminOrderQueryKey(order.id),
        order
      );
    },
  });

  const collectCodPayment = useMutation({
    mutationFn: orderServices.collectAdminCodPayment,
    meta: { successMessage: "COD payment marked as collected." },
    onSuccess: async (order) => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
      await queryClient.setQueryData(
        getAdminOrderQueryKey(order.id),
        order
      );
    },
  });

  return { createOrder, updateOrderStatus, collectCodPayment };
}
