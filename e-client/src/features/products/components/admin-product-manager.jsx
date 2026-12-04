"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { useAdminCategories } from "@/features/categories/hooks/use-admin-categories";
import {
  useAdminProductMutations,
  useAdminProducts,
} from "@/features/products/hooks/use-admin-products";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

const PAGE_SIZE = 20;

function formatPrice(price) {
  if (price === undefined || price === null) return "—";
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

export default function AdminProductManager() {
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [productToToggle, setProductToToggle] = useState(null);
  const [page, setPage] = useState(1);
  const categoryQuery = useAdminCategories({});
  const filters = {
    page,
    limit: PAGE_SIZE,
    ...(search ? { q: search } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(statusFilter !== "all"
      ? { isActive: statusFilter === "active" }
      : {}),
  };
  const productsQuery = useAdminProducts(filters);
  const { toggleProduct } = useAdminProductMutations();
  const categories = categoryQuery.data ?? [];
  const products = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const categoriesById = new Map(
    categories.map((category) => [category.id, category])
  );

  function handleToggleProduct(product) {
    setProductToToggle(product);
  }

  function confirmProductToggle() {
    if (!productToToggle) return;

    toggleProduct.mutate(productToToggle.id, {
      onSuccess: () => setProductToToggle(null),
    });
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Catalog
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            Products
          </h1>
          <p className="text-sm leading-6 text-zinc-600">
            Manage product details, category placement, media, and variants.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className={buttonVariants()}
        >
          <Plus aria-hidden="true" />
          Add product
        </Link>
      </header>

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-200 bg-white p-4">
        <form
          className="flex min-w-56 flex-1 items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(draftSearch.trim());
            setPage(1);
          }}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <label htmlFor="product-search" className="text-sm font-medium">
              Search products
            </label>
            <Input
              id="product-search"
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              placeholder="Product name or SKU"
            />
          </div>
          <Button type="submit" variant="outline" aria-label="Search products">
            <Search aria-hidden="true" />
            Search
          </Button>
        </form>

        <div className="w-full space-y-2 sm:w-56">
          <label htmlFor="product-category-filter" className="text-sm font-medium">
            Category
          </label>
          <select
            id="product-category-filter"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
            disabled={categoryQuery.isPending || categoryQuery.isError}
            className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          >
            <option value="">
              {categoryQuery.isPending ? "Loading categories…" : "All categories"}
            </option>
            {categories.map((category) => {
              const parent = categoriesById.get(category.parentId);
              const label = parent
                ? `${parent.name} / ${category.name}`
                : category.name;
              return (
                <option key={category.id} value={category.id}>
                  {label}
                  {category.isActive ? "" : " (inactive)"}
                </option>
              );
            })}
          </select>
        </div>

        <div className="w-full space-y-2 sm:w-40">
          <label htmlFor="product-status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="product-status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {categoryQuery.isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load categories for the filter:{" "}
          {getApiErrorMessage(categoryQuery.error)}
        </p>
      )}

      {productsQuery.isPending ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
          Loading products…
        </div>
      ) : productsQuery.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-white p-6 text-center"
        >
          <p className="text-sm text-destructive">
            {getApiErrorMessage(productsQuery.error)}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => productsQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center">
          <p className="font-medium text-zinc-900">No products found</p>
          <p className="mt-1 text-sm text-zinc-600">
            Add a product or adjust the search and filters.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Product
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Variants
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    From
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {products.map((product) => {
                  const category = categoriesById.get(product.categoryId);
                  const activeVariants = (product.variants ?? []).filter(
                    (variant) => variant.isActive !== false
                  );
                  const lowestPrice = activeVariants.reduce(
                    (lowest, variant) => Math.min(lowest, Number(variant.price)),
                    Number.POSITIVE_INFINITY
                  );

                  return (
                    <tr key={product.id} className="align-middle">
                      <td className="px-4 py-3">
                        <p className="font-medium text-zinc-900">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {product.upload?.length ?? 0} media file
                          {(product.upload?.length ?? 0) === 1 ? "" : "s"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {category
                          ? categoriesById.has(category.parentId)
                            ? `${categoriesById.get(category.parentId).name} / ${category.name}`
                            : category.name
                          : "Unknown category"}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {(product.variants ?? []).length}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {Number.isFinite(lowestPrice)
                          ? formatPrice(lowestPrice)
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            product.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className={buttonVariants({
                              variant: "outline",
                              size: "sm",
                            })}
                          >
                            <Pencil aria-hidden="true" />
                            Edit
                          </Link>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={toggleProduct.isPending}
                            onClick={() => handleToggleProduct(product)}
                          >
                            {product.isActive ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600">
            <p>
              {pagination?.total ?? products.length} product
              {(pagination?.total ?? products.length) === 1 ? "" : "s"}
              {pagination?.totalPages ? ` · Page ${page} of ${totalPages}` : ""}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || productsQuery.isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || productsQuery.isFetching}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}

      <ConfirmationDialog
        open={Boolean(productToToggle)}
        onOpenChange={(open) => {
          if (!open && !toggleProduct.isPending) {
            setProductToToggle(null);
          }
        }}
        title={`${productToToggle?.isActive ? "Deactivate" : "Activate"} product?`}
        description={
          productToToggle?.isActive
            ? `"${productToToggle.name}" will no longer be available in the storefront.`
            : `"${productToToggle?.name}" will be available in the storefront.`
        }
        confirmLabel={productToToggle?.isActive ? "Deactivate" : "Activate"}
        confirmVariant={productToToggle?.isActive ? "destructive" : "default"}
        isPending={toggleProduct.isPending}
        onConfirm={confirmProductToggle}
      />
    </section>
  );
}
