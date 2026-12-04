"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import OrderDetailPanel from "@/features/orders/components/order-detail-panel";
import {
  useAdminOrder,
  useOrderMutations,
} from "@/features/orders/hooks/use-orders";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

const nextStatuses = {
  pending: ["processing", "cancelled"],
  paid: ["processing"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export default function AdminOrderDetail({ orderId }) {
  const [actionError, setActionError] = useState("");
  const [cancellationDialogOpen, setCancellationDialogOpen] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const orderQuery = useAdminOrder(orderId);
  const { updateOrderStatus, collectCodPayment } = useOrderMutations();
  const order = orderQuery.data;

  async function changeStatus(status, reason) {
    setActionError("");
    try {
      await updateOrderStatus.mutateAsync({
        orderId,
        status,
        cancellationReason: reason,
      });

      if (status === "cancelled") {
        setCancellationDialogOpen(false);
        setCancellationReason("");
      }
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  function requestStatusChange(status) {
    if (status === "cancelled") {
      setActionError("");
      setCancellationDialogOpen(true);
      return;
    }

    void changeStatus(status);
  }

  async function markPaymentCollected() {
    setActionError("");
    try {
      await collectCodPayment.mutateAsync(orderId);
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  if (orderQuery.isPending) {
    return <p className="py-12 text-center text-sm text-zinc-600">Loading order…</p>;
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

  if (!order) return null;

  const payment = order.payments?.[0];
  const canCollectPayment =
    order.paymentMethod === "cash_on_delivery" &&
    ["shipped", "delivered"].includes(order.status) &&
    payment?.status === "pending";

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "-ml-2",
            })}
          >
            Back to orders
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Order details
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(nextStatuses[order.status] ?? []).map((status) => (
            <Button
              key={status}
              type="button"
              variant={status === "cancelled" ? "outline" : "default"}
              disabled={
                updateOrderStatus.isPending || collectCodPayment.isPending
              }
              onClick={() => requestStatusChange(status)}
            >
              {status === "cancelled"
                ? "Cancel order"
                : `Mark ${status}`}
            </Button>
          ))}
          {canCollectPayment && (
            <Button
              type="button"
              variant="outline"
              disabled={collectCodPayment.isPending}
              onClick={markPaymentCollected}
            >
              {collectCodPayment.isPending
                ? "Saving…"
                : "Mark COD collected"}
            </Button>
          )}
        </div>
      </header>

      {actionError && !cancellationDialogOpen && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-white p-3 text-sm text-destructive"
        >
          {actionError}
        </p>
      )}
      <ConfirmationDialog
        open={cancellationDialogOpen}
        onOpenChange={(open) => {
          setCancellationDialogOpen(open);
          if (!open) setCancellationReason("");
        }}
        title="Cancel this order?"
        description="This will change the order status to cancelled. You can optionally add a reason."
        confirmLabel="Cancel order"
        isPending={updateOrderStatus.isPending}
        onConfirm={() =>
          changeStatus("cancelled", cancellationReason.trim() || undefined)
        }
      >
        <div className="mt-4 space-y-2">
          <label
            htmlFor="cancellation-reason"
            className="text-sm font-medium text-zinc-900"
          >
            Cancellation reason (optional)
          </label>
          <textarea
            id="cancellation-reason"
            rows={3}
            maxLength={500}
            value={cancellationReason}
            onChange={(event) => setCancellationReason(event.target.value)}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          {actionError && (
            <p role="alert" className="text-sm text-destructive">
              {actionError}
            </p>
          )}
        </div>
      </ConfirmationDialog>
      {order.cancellationReason && (
        <p className="rounded-md border border-zinc-200 bg-white p-3 text-sm">
          Cancellation reason: {order.cancellationReason}
        </p>
      )}
      <OrderDetailPanel order={order} showCustomer />
    </section>
  );
}
