import { Suspense } from "react";
import { redirect } from "next/navigation";
import ProductCard from "@/features/products/components/product-card";
import ProductPagination, {
  getPageNumber,
} from "@/features/products/components/product-pagination";
import { productServices } from "@/features/products/api/product-service";
import ProductGridSkeleton from "@/features/products/components/product-grid-skeleton";

async function SearchResults({ searchParams }) {
  const { q, page: pageParam } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  if (!query) {
    return <p>Enter a product name to search.</p>;
  }

  const page = getPageNumber(pageParam);
  const { products, pagination } = await productServices.getProducts({
    q: query,
    page,
    limit: 20,
  });
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const getPageHref = (nextPage) =>
    `/search?${new URLSearchParams({
      q: query,
      page: String(nextPage),
    })}`;

  if (page > totalPages) {
    redirect(getPageHref(totalPages));
  }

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

      <ProductPagination
        currentPage={page}
        totalPages={totalPages}
        previousHref={page > 1 ? getPageHref(page - 1) : undefined}
        nextHref={page < totalPages ? getPageHref(page + 1) : undefined}
      />
    </>
  );
}

export default function SearchPage({ searchParams }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <ProductGridSkeleton count={20} heading />
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}