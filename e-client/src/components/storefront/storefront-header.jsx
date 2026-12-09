import { Suspense } from "react";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AccountLink from "@/features/auth/components/account-link";
import CartDrawerTrigger from "@/features/cart/components/cart-drawer-trigger";
import { categoryServices } from "@/features/categories/api/category-service";
import CategoryMenuLink from "@/components/storefront/category-menu-link";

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
          <details
            key={category.id}
            name="storefront-categories"
            className="group relative"
          >
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-md px-3 py-2 font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 [&::-webkit-details-marker]:hidden">
              {category.name}
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="transition-transform group-open:rotate-180"
              />
            </summary>

            <div className="absolute left-0 top-full z-30 mt-1 min-w-48 rounded-md border border-zinc-200 bg-white p-1 shadow-lg">
              <CategoryMenuLink
                href={`/collections/${category.slug}`}
                className="block rounded px-3 py-2 font-medium text-zinc-900 hover:bg-zinc-100"
              >
                All {category.name}
              </CategoryMenuLink>
              {children.length > 0 && (
                <div className="my-1 border-t border-zinc-100 pt-1">
                  {children.map((child) => (
                    <CategoryMenuLink
                      key={child.id}
                      href={`/collections/${child.slug}`}
                      className="block rounded px-3 py-2 text-zinc-700 hover:bg-zinc-100 hover:text-black"
                    >
                      {child.name}
                    </CategoryMenuLink>
                  ))}
                </div>
              )}
            </div>
          </details>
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
