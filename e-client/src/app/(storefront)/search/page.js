import { Suspense } from "react";
import ProductCard from "@/features/products/components/product-card";
import { productServices } from "@/features/products/api/product-service";

async function SearchResults({ searchParams }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  if (!query) {
    return <p>Enter a product name to search.</p>;
  }

  const { products } = await productServices.getProducts({
    q: query,
    limit: 20,
  });

  return (
    <>
      <h1 className="text-xl font-semibold">
        Search results for “{query}”
      </h1>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-zinc-600">
          No products found for “{query}”.
        </p>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <p className="py-12 text-center text-zinc-500">
            Searching products…
          </p>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}