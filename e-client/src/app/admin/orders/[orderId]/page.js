import { Suspense } from "react";
import AdminOrderDetail from "@/features/orders/components/admin-order-detail";

async function AdminOrderDetailContent({ params }) {
  const { orderId } = await params;
  return <AdminOrderDetail orderId={orderId} />;
}

export default function AdminOrderDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-8 text-sm text-zinc-600">Loading order…</p>
      }
    >
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
