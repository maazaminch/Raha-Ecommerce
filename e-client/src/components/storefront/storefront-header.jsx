import { Suspense } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AccountLink from "@/features/auth/components/account-link";
import CartDrawerTrigger from "@/features/cart/components/cart-drawer-trigger";
import { categoryServices } from "@/features/categories/api/category-service";
import CategoryDropdown from "@/components/storefront/category-dropdown";

async function CategoryNavigation() {
  let categories;

  try {
    categories = await categoryServices.getCategories();
  } catch (error) {
    if (error?.digest === "HANGING_PROMISE_REJECTION") throw error;
    if (!(error instanceof Error)) throw error;
    console.error("Could not load storefront categories", error);
    return (
      <p className="mx-auto max-w-7xl px-4 pb-3 text-sm text-destructive sm:px-6 lg:px-8">
        Categories could not be loaded.
      </p>
    );
  }

  const parentCategories = categories.filter((category) => !category.parentId);
  const childrenByParentId = new Map();
  for (const category of categories) {
    if (!category.parentId) continue;
    const children = childrenByParentId.get(category.parentId) ?? [];
    children.push(category);
    childrenByParentId.set(category.parentId, children);
  }

  return (
    <nav
      aria-label="Product categories"
      className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-4 pb-3 text-sm sm:px-6 lg:px-8"
    >
      {parentCategories.map((category) => {
        const children = childrenByParentId.get(category.id) ?? [];

        return (
          <CategoryDropdown
            key={category.id}
            category={category}
            subcategories={children}
          />
        );
      })}
    </nav>
  );
}

export default function StorefrontHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 text-2xl font-bold tracking-[0.18em]"
          aria-label="Raha home"
        >
          RAHA
        </Link>

        <form action="/search" className="group hidden max-w-md flex-1 sm:flex">
          <label htmlFor="storefront-search" className="sr-only">
            Search products
          </label>
          <Input
            id="storefront-search"
            name="q"
            type="search"
            placeholder="Search products"
            className="h-9 min-w-0 flex-1 rounded-r-none border-r-0 px-3 text-sm"
          />
          <Button
            type="submit"
            aria-label="Search"
            variant="outline"
            size="icon"
            className="h-9 w-10 rounded-l-none group-focus-within:border-ring group-focus-within:ring-3 group-focus-within:ring-ring/50"
          >
            <Search size={18} aria-hidden="true" />
          </Button>
        </form>

        <div className="flex shrink-0 items-center gap-4">
          <AccountLink />
          <CartDrawerTrigger />
        </div>
      </div>

      <form action="/search" className="group flex gap-2 px-4 pb-3 sm:hidden">
        <label htmlFor="mobile-storefront-search" className="sr-only">
          Search products
        </label>
        <Input
          id="mobile-storefront-search"
          name="q"
          type="search"
          placeholder="Search products"
          className="h-9 min-w-0 flex-1 px-3 text-sm"
        />
        <Button
          type="submit"
          aria-label="Search"
          variant="outline"
          size="icon"
          className="h-9 w-10 group-focus-within:border-ring group-focus-within:ring-3 group-focus-within:ring-ring/50"
        >
          <Search size={18} aria-hidden="true" />
        </Button>
      </form>

      <Suspense
        fallback={<div className="h-8 border-t border-zinc-100" aria-hidden />}
      >
        <CategoryNavigation />
      </Suspense>
    </header>
  );
}
