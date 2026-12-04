"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useCustomerOrders } from "@/features/orders/hooks/use-orders";
import {
  formatOrderDate,
  formatOrderPrice,
  formatOrderStatus,
  getOrderStatusClassName,
} from "@/features/orders/lib/order-formatters";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

export default function CustomerOrderHistory() {
  const [page, setPage] = useState(1);
  const { user, isLoading: isAuthLoading } = useAuth();
  const ordersQuery = useCustomerOrders(
    { page, limit: 20 },
    Boolean(user)
  );
  const orders = ordersQuery.data?.orders ?? [];
  const pagination = ordersQuery.data?.pagination;

  if (isAuthLoading) {
    return <p className="py-12 text-center text-sm text-zinc-600">Loading…</p>;
  }

  if (!user) {
    return (
      <section className="rounded-lg border border-zinc-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-semibold">Sign in to view your orders</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Guest orders are confirmed at checkout but are not saved to an account.
        </p>
        <Link
          href="/sign-in"
          className={buttonVariants({ className: "mt-5" })}
        >
          Sign in
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Account
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">My orders</h1>
        <p className="mt-2 text-sm text-zinc-600">
          View the status and details of your orders.
        </p>
      </header>

      {ordersQuery.isPending ? (
        <p className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600">
          Loading orders…
        </p>
      ) : ordersQuery.isError ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-white p-6">
          <p className="text-sm text-destructive">
            {getApiErrorMessage(ordersQuery.error)}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => ordersQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center">
          <p className="font-medium">You haven’t placed any orders yet.</p>
          <Link
            href="/"
            className={buttonVariants({ className: "mt-4" })}
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {orders.map((order) => (
              <article
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-4"
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs text-zinc-500">
                    Order {order.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-zinc-600">
                    {formatOrderDate(order.createdAt)} ·{" "}
                    {order.items?.length ?? 0} items
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatOrderPrice(order.totalAmount)}
                    </p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getOrderStatusClassName(
                        order.status
                      )}`}
                    >
                      {formatOrderStatus(order.status)}
                    </span>
                  </div>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    Details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm text-zinc-600">
            <p>
              Page {page} of {Math.max(1, pagination?.totalPages ?? 1)}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={page <= 1 || ordersQuery.isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={
                  page >= (pagination?.totalPages ?? 1) ||
                  ordersQuery.isFetching
                }
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination?.totalPages ?? 1, current + 1)
                  )
                }
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
