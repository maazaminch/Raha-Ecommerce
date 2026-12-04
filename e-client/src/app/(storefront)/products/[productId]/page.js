import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetails from "@/features/products/components/product-details";
import { productServices } from "@/features/products/api/product-service";

async function ProductPageContent({ params }) {
  const { productId } = await params;
  let product;

  try {
    product = await productServices.getProductById(productId);
  } catch (error) {
    if (error instanceof Error && error.message === "Product not found") {
      notFound();
    }

    throw error;
  }

  return <ProductDetails key={product.id} product={product} />;
}

export default function ProductPage({ params }) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
    <Suspense
      fallback={
        <p className="py-16 text-center text-zinc-500">Loading product…</p>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
    </main>
  );
}
