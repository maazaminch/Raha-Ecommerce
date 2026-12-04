import { Suspense } from "react";
import CustomerOrderDetail from "@/features/orders/components/customer-order-detail";

async function AccountOrderDetailContent({ params }) {
  const { orderId } = await params;
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <CustomerOrderDetail orderId={orderId} />
    </main>
  );
}

export default function AccountOrderDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 text-sm text-zinc-600 sm:px-6 lg:px-8">
          Loading order…
        </main>
      }
    >
      <AccountOrderDetailContent params={params} />
    </Suspense>
  );
}
