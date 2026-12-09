import { Suspense } from "react";
import { categoryServices } from "@/features/categories/api/category-service";
import CategoryProductSection from "@/features/home/components/category-product-section";
import { productServices } from "@/features/products/api/product-service";
import ProductGridSkeleton from "@/features/products/components/product-grid-skeleton";

async function HomeContent({ searchParams }) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim() : "";
  const categories = await categoryServices.getCategories();
  const rootCategories = categories.filter((category) => !category.parentId);

  const sections = await Promise.all(
    rootCategories.map(async (category) => {
      const { products } = await productServices.getProducts({
        categoryId: category.id,
        limit: 5,
        ...(search ? { q: search } : {}),
      });

      return { category, products };
    })
  );
  const visibleSections = search
    ? sections.filter(({ products }) => products.length > 0)
    : sections;

  return (
    <div className="flex flex-col gap-12">
      {search && (
        <h1 className="text-xl font-semibold">
          Search results for “{search}”
        </h1>
      )}

      {visibleSections.map(({ category, products }) => (
        <CategoryProductSection
          key={category.id}
          category={category}
          products={products}
        />
      ))}

      {search && visibleSections.length === 0 && (
        <p className="py-16 text-center text-zinc-600">
          No products found for “{search}”.
        </p>
      )}
    </div>
  );
}

export default function Home({ searchParams }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Suspense
        fallback={
          <ProductGridSkeleton sections={3} count={5} cover />
        }
      >
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
