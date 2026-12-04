"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/features/cart/hooks/use-cart";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useOrderMutations } from "@/features/orders/hooks/use-orders";
import { formatOrderPrice } from "@/features/orders/lib/order-formatters";
import {
  getProductMediaUrl,
  isVideoMedia,
} from "@/features/products/lib/product-media";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

const initialForm = {
  customerName: "",
  customerEmail: "",
  customerContact: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  stateProvince: "",
  postalCode: "",
  country: "Pakistan",
};

function OrderConfirmation({ order, cartItems, isAuthenticated }) {
  const imagePathsBySku = new Map(
    cartItems.map((cartItem) => {
      const uploads = cartItem.variant?.product?.upload;
      const imagePath = Array.isArray(uploads)
        ? uploads.find(
            (path) => typeof path === "string" && !isVideoMedia(path)
          )
        : null;

      return [cartItem.variant?.sku, imagePath];
    })
  );

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Order placed
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Thank you for your order
        </h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Your order is confirmed. Payment is due in cash when it is delivered.
        </p>

        <dl className="mt-6 grid gap-4 rounded-md bg-zinc-50 p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-zinc-500">Order number</dt>
            <dd className="mt-1 break-all font-mono text-sm">{order.id}</dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-500">Order total</dt>
            <dd className="mt-1 font-semibold">
              {formatOrderPrice(order.totalAmount)}
            </dd>
          </div>
        </dl>

        <ul className="mt-5 divide-y divide-zinc-100">
          {(order.items ?? []).map((item) => {
            const imagePath = imagePathsBySku.get(item.variantSku);
            const imageUrl = imagePath
              ? getProductMediaUrl(imagePath)
              : null;

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-zinc-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={item.productName}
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
                  <span className="min-w-0">
                    {item.productName} × {item.quantity}
                  </span>
                </div>
                <span className="shrink-0">
                  {formatOrderPrice(Number(item.unitPrice) * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          {isAuthenticated && (
            <Link
              href="/account/orders"
              className={buttonVariants()}
            >
              View my orders
            </Link>
          )}
          <Link
            href="/"
            className={buttonVariants({ variant: "outline" })}
          >
            Continue shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

function CheckoutContent({ user, isAuthenticated }) {
  const [form, setForm] = useState(() => ({
    ...initialForm,
    customerName: user?.name ?? "",
    customerEmail: user?.email ?? "",
    customerContact: user?.contact ?? "",
  }));
  const [submitError, setSubmitError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const cartQuery = useCart();
  const { createOrder } = useOrderMutations();
  const items = cartQuery.data ?? [];
  const subtotalCents = items.reduce(
    (total, item) =>
      total +
      Math.round(Number(item.variant?.price ?? 0) * 100) * item.quantity,
    0
  );
  const shippingCents = 20000;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitOrder(event) {
    event.preventDefault();
    setSubmitError("");

    try {
      const order = await createOrder.mutateAsync({
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim(),
        customerContact: form.customerContact.trim(),
        shippingAddress: {
          addressLine1: form.addressLine1.trim(),
          ...(form.addressLine2.trim()
            ? { addressLine2: form.addressLine2.trim() }
            : {}),
          city: form.city.trim(),
          ...(form.stateProvince.trim()
            ? { stateProvince: form.stateProvince.trim() }
            : {}),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
        paymentMethod: "cash_on_delivery",
      });
      setPlacedOrder({ order, cartItems: items });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    }
  }

  if (placedOrder) {
    return (
      <OrderConfirmation
        order={placedOrder.order}
        cartItems={placedOrder.cartItems}
        isAuthenticated={isAuthenticated}
      />
    );
  }

  if (cartQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 text-sm text-zinc-600 sm:px-6">
        Loading checkout…
      </main>
    );
  }

  if (cartQuery.isError) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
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
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 text-center sm:px-6">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Add items to your cart before checking out.
        </p>
        <Link href="/" className={buttonVariants({ className: "mt-5" })}>
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Cash on delivery
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Enter your delivery details. You can checkout as a guest or while
          signed in.
        </p>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form
          onSubmit={submitOrder}
          className="space-y-6 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6"
        >
          <section className="space-y-4">
            <div>
              <h2 className="font-semibold">Contact details</h2>
              <p className="mt-1 text-sm text-zinc-600">
                We’ll use these details for delivery.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="checkout-name" className="text-sm font-medium">
                  Full name
                </label>
                <Input
                  id="checkout-name"
                  name="customerName"
                  autoComplete="name"
                  maxLength={100}
                  required
                  value={form.customerName}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="checkout-email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="checkout-email"
                  type="email"
                  name="customerEmail"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={form.customerEmail}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="checkout-contact" className="text-sm font-medium">
                  Phone number
                </label>
                <Input
                  id="checkout-contact"
                  type="tel"
                  name="customerContact"
                  autoComplete="tel"
                  maxLength={20}
                  required
                  value={form.customerContact}
                  onChange={updateField}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 border-t border-zinc-100 pt-5">
            <div>
              <h2 className="font-semibold">Delivery address</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="address-line-1" className="text-sm font-medium">
                  Address
                </label>
                <Input
                  id="address-line-1"
                  name="addressLine1"
                  autoComplete="address-line1"
                  maxLength={150}
                  required
                  value={form.addressLine1}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="address-line-2" className="text-sm font-medium">
                  Apartment, suite, etc. (optional)
                </label>
                <Input
                  id="address-line-2"
                  name="addressLine2"
                  autoComplete="address-line2"
                  maxLength={150}
                  value={form.addressLine2}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="address-city" className="text-sm font-medium">
                  City
                </label>
                <Input
                  id="address-city"
                  name="city"
                  autoComplete="address-level2"
                  maxLength={100}
                  required
                  value={form.city}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="address-state" className="text-sm font-medium">
                  State / province (optional)
                </label>
                <Input
                  id="address-state"
                  name="stateProvince"
                  autoComplete="address-level1"
                  maxLength={100}
                  value={form.stateProvince}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="address-postal" className="text-sm font-medium">
                  Postal code
                </label>
                <Input
                  id="address-postal"
                  name="postalCode"
                  autoComplete="postal-code"
                  maxLength={20}
                  required
                  value={form.postalCode}
                  onChange={updateField}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="address-country" className="text-sm font-medium">
                  Country
                </label>
                <Input
                  id="address-country"
                  name="country"
                  autoComplete="country-name"
                  maxLength={100}
                  required
                  value={form.country}
                  onChange={updateField}
                />
              </div>
            </div>
          </section>

          <section className="border-t border-zinc-100 pt-5">
            <h2 className="font-semibold">Payment</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Cash on delivery. Pay the total in cash when your order arrives.
            </p>
          </section>

          {submitError && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-red-50 p-3 text-sm text-destructive"
            >
              {submitError}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={createOrder.isPending}>
              {createOrder.isPending ? "Placing order…" : "Place order"}
            </Button>
            <Link
              href="/"
              className={buttonVariants({ variant: "outline" })}
            >
              Continue shopping
            </Link>
          </div>
        </form>

        <aside className="h-fit space-y-4 rounded-lg border border-zinc-200 bg-white p-5">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex justify-between gap-4 text-sm"
              >
                <span className="text-zinc-600">
                  {item.variant?.product?.name ?? "Product"} × {item.quantity}
                </span>
                <span className="shrink-0">
                  {formatOrderPrice(
                    (Math.round(Number(item.variant?.price ?? 0) * 100) *
                      item.quantity) /
                      100
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-zinc-100 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-600">Subtotal</span>
              <span>{formatOrderPrice(subtotalCents / 100)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-600">Delivery</span>
              <span>{formatOrderPrice(shippingCents / 100)}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-100 pt-3 font-semibold">
              <span>Total</span>
              <span>{formatOrderPrice((subtotalCents + shippingCents) / 100)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 text-sm text-zinc-600 sm:px-6">
        Loading checkout…
      </main>
    );
  }

  return (
    <CheckoutContent
      key={user?.id ?? "guest-checkout"}
      user={user}
      isAuthenticated={isAuthenticated}
    />
  );
}
