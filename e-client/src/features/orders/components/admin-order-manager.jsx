"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAdminOrders } from "@/features/orders/hooks/use-orders";
import {
  formatOrderDate,
  formatOrderPrice,
  formatOrderStatus,
  getOrderStatusClassName,
} from "@/features/orders/lib/order-formatters";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

const PAGE_SIZE = 20;

export default function AdminOrderManager() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const ordersQuery = useAdminOrders({
    page,
    limit: PAGE_SIZE,
    ...(status ? { status } : {}),
  });
  const orders = ordersQuery.data?.orders ?? [];
  const pagination = ordersQuery.data?.pagination;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Store
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Orders</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Review customer orders and update their delivery status.
          </p>
        </div>
        <div className="w-full space-y-2 sm:w-48">
          <label htmlFor="admin-order-status" className="text-sm font-medium">
            Filter by status
          </label>
          <select
            id="admin-order-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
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
          <p className="font-medium">No orders found</p>
          <p className="mt-1 text-sm text-zinc-600">
            Orders will appear here after customers check out.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Order
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Customer
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-mono text-xs">
                      {order.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.customerName}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {order.customerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {formatOrderDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {formatOrderPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusClassName(
                          order.status
                        )}`}
                      >
                        {formatOrderStatus(order.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        View order
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600">
            <p>
              {pagination?.total ?? orders.length} orders · Page {page} of{" "}
              {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || ordersQuery.isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || ordersQuery.isFetching}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
