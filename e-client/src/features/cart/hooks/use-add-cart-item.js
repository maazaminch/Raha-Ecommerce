import { useCartMutations } from "@/features/cart/hooks/use-cart";

export function useAddCartItem() {
  return useCartMutations().addItem;
}
