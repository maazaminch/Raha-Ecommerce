"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  OPEN_CART_DRAWER_EVENT,
  useCart,
  useCartMutations,
} from "@/features/cart/hooks/use-cart";
import {
  getProductMediaUrl,
  isVideoMedia,
} from "@/features/products/lib/product-media";
import { formatOrderPrice } from "@/features/orders/lib/order-formatters";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

function CartDrawer({ dialogRef, enabled, onClose }) {
  const [confirmation, setConfirmation] = useState(null);
  const cartQuery = useCart({ enabled });
  const { updateItemQuantity, removeItem, clearCart } = useCartMutations();
  const items = cartQuery.data ?? [];
  const subtotalCents = items.reduce(
    (total, item) =>
      total +
      Math.round(Number(item.variant?.price ?? 0) * 100) * item.quantity,
    0
  );
  const isMutating =
    updateItemQuantity.isPending ||
    removeItem.isPending ||
    clearCart.isPending;
  const isConfirmationPending = removeItem.isPending || clearCart.isPending;

  function confirmCartAction() {
    if (!confirmation) return;

    const onSuccess = () => setConfirmation(null);
    if (confirmation.type === "clear") {
      clearCart.mutate(undefined, { onSuccess });
    } else {
      removeItem.mutate(confirmation.item.id, { onSuccess });
    }
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-label="Shopping cart"
        className="fixed inset-y-0 left-auto right-0 m-0 h-full max-h-none w-full max-w-md border-0 bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-black/40"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current.close();
          }
        }}
        onClose={onClose}
      >
        <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">Your cart</h2>
            <p className="text-sm text-zinc-500">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close cart"
            onClick={() => dialogRef.current?.close()}
          >
            <X aria-hidden="true" />
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-5">
          {cartQuery.isPending ? (
            <p className="py-8 text-center text-sm text-zinc-600">
              Loading your cart…
            </p>
          ) : cartQuery.isError ? (
            <div className="py-8 text-center">
              <p role="alert" className="text-sm text-destructive">
                {getApiErrorMessage(cartQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => cartQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag
                className="mx-auto size-8 text-zinc-400"
                aria-hidden="true"
              />
              <p className="mt-4 font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm text-zinc-600">
                Add something from the store to get started.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {items.map((item) => {
                const product = item.variant?.product;
                const variant = item.variant;
                const stock = Number(variant?.stock ?? 0);
                const imagePath = Array.isArray(product?.upload)
                  ? product.upload.find(
                      (path) =>
                        typeof path === "string" && !isVideoMedia(path)
                    )
                  : null;
                const imageUrl = imagePath
                  ? getProductMediaUrl(imagePath)
                  : null;
                const attributes = Object.entries(
                  variant?.variantAttributes ?? {}
                )
                  .map(([name, value]) => `${name}: ${String(value)}`)
                  .join(" · ");

                return (
                  <li key={item.id} className="py-4">
                    <div className="flex justify-between gap-3">
                      <div className="flex min-w-0 gap-3">
                        <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-zinc-100">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={product?.name ?? "Product"}
                              fill
                              sizes="64px"
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <ShoppingBag
                              className="size-6 text-zinc-400"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {product?.name ?? "Unavailable product"}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {attributes || `SKU: ${variant?.sku ?? "Unavailable"}`}
                          </p>
                          <p className="mt-2 text-sm font-medium">
                            {formatOrderPrice(variant?.price ?? 0)}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${product?.name ?? "item"} from cart`}
                        disabled={isMutating}
                        onClick={() => removeItem.mutate(item.id)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Decrease quantity of ${product?.name ?? "item"}`}
                          disabled={item.quantity <= 1 || isMutating}
                          onClick={() =>
                            updateItemQuantity.mutate({
                              cartItemId: item.id,
                              quantity: item.quantity - 1,
                            })
                          }
                        >
                          <Minus aria-hidden="true" />
                        </Button>
                        <span className="min-w-6 text-center" aria-live="polite">
                          {item.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Increase quantity of ${product?.name ?? "item"}`}
                          disabled={
                            item.quantity >= stock ||
                            !variant?.isActive ||
                            isMutating
                          }
                          onClick={() =>
                            updateItemQuantity.mutate({
                              cartItemId: item.id,
                              quantity: item.quantity + 1,
                            })
                          }
                        >
                          <Plus aria-hidden="true" />
                        </Button>
                      </div>
                      <p className="text-sm font-semibold">
                        {formatOrderPrice(
                          (Math.round(Number(variant?.price ?? 0) * 100) *
                            item.quantity) /
                            100
                        )}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && !cartQuery.isError && (
          <footer className="space-y-3 border-t border-zinc-200 bg-white p-5">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-600">Subtotal</span>
              <span className="font-semibold">
                {formatOrderPrice(subtotalCents / 100)}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              Delivery fee of PKR 200 is added at checkout.
            </p>
            <Link
              href="/checkout"
              className={buttonVariants({ className: "w-full" })}
              onClick={() => dialogRef.current?.close()}
            >
              Continue to checkout
            </Link>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={isMutating}
              onClick={() => setConfirmation({ type: "clear" })}
            >
              Clear cart
            </Button>
          </footer>
        )}
        </div>
      </dialog>

      <ConfirmationDialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open && !isConfirmationPending) setConfirmation(null);
        }}
        title={
          confirmation?.type === "clear" ? "Clear your cart?" : "Remove item?"
        }
        description={
          confirmation?.type === "clear"
            ? "This will remove all items from your cart."
            : `Remove "${confirmation?.item.variant?.product?.name ?? "this item"}" from your cart?`
        }
        confirmLabel={confirmation?.type === "clear" ? "Clear cart" : "Remove"}
        isPending={isConfirmationPending}
        onConfirm={confirmCartAction}
      />
    </>
  );
}

export default function CartDrawerTrigger() {
  const dialogRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const { isLoading: isAuthLoading } = useAuth();
  const cartQuery = useCart({ enabled: !isAuthLoading });
  const cartItemCount = (cartQuery.data ?? []).reduce(
    (total, item) => total + item.quantity,
    0
  );

  useEffect(() => {
    function openCartDrawer() {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
      setIsOpen(true);
    }

    window.addEventListener(OPEN_CART_DRAWER_EVENT, openCartDrawer);
    return () =>
      window.removeEventListener(OPEN_CART_DRAWER_EVENT, openCartDrawer);
  }, []);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="gap-2 px-2 text-zinc-800"
        aria-label={
          cartItemCount > 0
            ? `Shopping cart, ${cartItemCount} ${
                cartItemCount === 1 ? "item" : "items"
              }`
            : "Shopping cart"
        }
        aria-haspopup="dialog"
        onClick={() => {
          dialogRef.current?.showModal();
          setIsOpen(true);
        }}
      >
        <span className="relative inline-flex">
          <ShoppingBag size={20} aria-hidden="true" />
          {cartItemCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-2 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] font-semibold leading-none text-white"
            >
              {cartItemCount > 99 ? "99+" : cartItemCount}
            </span>
          )}
        </span>
        <span className="hidden sm:inline">Cart</span>
      </Button>
      <CartDrawer
        dialogRef={dialogRef}
        enabled={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
