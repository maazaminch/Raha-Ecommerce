import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { categoryServices } from "@/features/categories/api/category-service";
import CategoryCover from "@/features/categories/components/category-cover";
import { productServices } from "@/features/products/api/product-service";
import ProductCard from "@/features/products/components/product-card";
import ProductPagination, {
  getPageNumber,
} from "@/features/products/components/product-pagination";
import ProductGridSkeleton from "@/features/products/components/product-grid-skeleton";

async function CollectionContent({ params, searchParams }) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = getPageNumber(pageParam);
  let category;

  try {
    category = await categoryServices.getCategoryBySlug(slug);
  } catch (error) {
    if (error instanceof Error && error.message === "Category not found") {
      notFound();
    }

    throw error;
  }

  const { products, pagination } = await productServices.getProducts({
    categoryId: category.id,
    page,
    limit: 20,
  });
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const getPageHref = (nextPage) =>
    `/collections/${encodeURIComponent(slug)}?page=${nextPage}`;

  if (page > totalPages) {
    redirect(getPageHref(totalPages));
  }

  return (
    <div className="flex flex-col gap-8">
      <CategoryCover category={category} />

      {products.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-zinc-600">
          No products are available in this category yet.
        </p>
      )}
      <ProductPagination
        currentPage={page}
        totalPages={totalPages}
        previousHref={page > 1 ? getPageHref(page - 1) : undefined}
        nextHref={page < totalPages ? getPageHref(page + 1) : undefined}
      />
    </div>
  );
}

export default function CollectionPage({ params, searchParams }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Suspense
        fallback={
          <ProductGridSkeleton count={20} cover />
        }
      >
        <CollectionContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
