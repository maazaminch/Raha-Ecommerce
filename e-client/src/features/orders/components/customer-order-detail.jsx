"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import OrderDetailPanel from "@/features/orders/components/order-detail-panel";
import { useCustomerOrder } from "@/features/orders/hooks/use-orders";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

export default function CustomerOrderDetail({ orderId }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const orderQuery = useCustomerOrder(orderId, Boolean(user));

  if (isAuthLoading || (user && orderQuery.isPending)) {
    return <p className="py-12 text-center text-sm text-zinc-600">Loading order…</p>;
  }

  if (!user) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center">
        <p className="text-sm text-zinc-700">Sign in to view this order.</p>
        <Link href="/sign-in" className={buttonVariants({ className: "mt-4" })}>
          Sign in
        </Link>
      </div>
    );
  }

  if (orderQuery.isError) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-white p-6">
        <p className="text-sm text-destructive">
          {getApiErrorMessage(orderQuery.error)}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => orderQuery.refetch()}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!orderQuery.data) return null;

  return (
    <section className="space-y-6">
      <header>
        <Link
          href="/account/orders"
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "-ml-2",
          })}
        >
          Back to my orders
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Order details
        </h1>
      </header>
      <OrderDetailPanel order={orderQuery.data} />
    </section>
  );
}
