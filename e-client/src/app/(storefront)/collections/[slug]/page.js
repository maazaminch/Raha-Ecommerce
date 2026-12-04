import { Suspense } from "react";
import { notFound } from "next/navigation";
import { categoryServices } from "@/features/categories/api/category-service";
import CategoryCover from "@/features/categories/components/category-cover";
import { productServices } from "@/features/products/api/product-service";
import ProductCard from "@/features/products/components/product-card";

async function CollectionContent({ params }) {
  const { slug } = await params;
  let category;

  try {
    category = await categoryServices.getCategoryBySlug(slug);
  } catch (error) {
    if (error instanceof Error && error.message === "Category not found") {
      notFound();
    }

    throw error;
  }

  const { products } = await productServices.getProducts({
    categoryId: category.id,
    limit: 20,
  });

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
    </div>
  );
}

export default function CollectionPage({ params }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Suspense
        fallback={
          <p className="py-16 text-center text-zinc-500">Loading category…</p>
        }
      >
        <CollectionContent params={params} />
      </Suspense>
    </main>
  );
}
