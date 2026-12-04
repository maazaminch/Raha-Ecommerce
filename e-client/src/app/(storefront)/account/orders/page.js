import CustomerOrderHistory from "@/features/orders/components/customer-order-history";

export default function AccountOrdersPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <CustomerOrderHistory />
    </main>
  );
}
