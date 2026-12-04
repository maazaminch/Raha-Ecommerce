import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartServices } from "@/features/cart/api/cart-service";
import { CART_QUERY_KEY } from "@/features/cart/lib/cart-query-keys";

export const OPEN_CART_DRAWER_EVENT = "cart:open";

export function useCart({ enabled = true } = {}) {
  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: cartServices.getCart,
    enabled,
    meta: { skipGlobalErrorToast: true },
  });
}

export function useCartMutations() {
  const queryClient = useQueryClient();
  const invalidateCart = () =>
    queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });

  const addItem = useMutation({
    mutationFn: ({ productVariantId, quantity }) =>
      cartServices.addItem(productVariantId, quantity),
    meta: { successMessage: "Added to your cart." },
    onSuccess: async () => {
      await invalidateCart();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(OPEN_CART_DRAWER_EVENT));
      }
    },
  });
  const updateItemQuantity = useMutation({
    mutationFn: cartServices.updateItemQuantity,
    onSuccess: invalidateCart,
  });
  const removeItem = useMutation({
    mutationFn: cartServices.removeItem,
    meta: { successMessage: "Item removed from your cart." },
    onSuccess: invalidateCart,
  });
  const clearCart = useMutation({
    mutationFn: cartServices.clearCart,
    meta: { successMessage: "Cart cleared." },
    onSuccess: invalidateCart,
  });

  return { addItem, updateItemQuantity, removeItem, clearCart };
}
