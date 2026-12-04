import { Suspense } from "react";
import AdminProductEditor from "@/features/products/components/admin-product-editor";

async function EditAdminProductContent({ params }) {
  const { productId } = await params;
  return <AdminProductEditor productId={productId} />;
}

export default function EditAdminProductPage({ params }) {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-8 text-sm text-zinc-600">Loading product…</p>
      }
    >
      <EditAdminProductContent params={params} />
    </Suspense>
  );
}
