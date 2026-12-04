import CategoryCover from "@/features/categories/components/category-cover";
import ProductCard from "@/features/products/components/product-card";

export default function CategoryProductSection({ category, products }) {
  return (
    <section className="space-y-6">
      <CategoryCover category={category} />

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length === 0 && (
        <p className="text-sm text-zinc-500">
          No products are available in this category yet.
        </p>
      )}
    </section>
  );
}
