"use client";

import { useState } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import CategoryForm from "@/features/categories/components/category-form";
import {
  useAdminCategories,
  useAdminCategoryMutations,
} from "@/features/categories/hooks/use-admin-categories";

export default function AdminCategoriesScreen() {
  const [formCategory, setFormCategory] = useState(undefined);
  const [categoryToToggle, setCategoryToToggle] = useState(null);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const filters = {
    ...(search ? { q: search } : {}),
    ...(statusFilter !== "all"
      ? { isActive: statusFilter === "active" }
      : {}),
  };
  const categoriesQuery = useAdminCategories(filters);
  const { createCategory, updateCategory, toggleCategory } =
    useAdminCategoryMutations();
  const categories = categoriesQuery.data ?? [];
  const isFormOpen = formCategory !== undefined;
  const isSaving = createCategory.isPending || updateCategory.isPending;
  const parentNames = new Map(
    categories.map((category) => [category.id, category.name])
  );
  const childCounts = new Map();
  for (const category of categories) {
    if (category.parentId) {
      childCounts.set(
        category.parentId,
        (childCounts.get(category.parentId) ?? 0) + 1
      );
    }
  }

  function handleCategorySubmit(values, category) {
    if (!category) {
      createCategory.mutate(values, {
        onSuccess: () => {
          setFormCategory(undefined);
          setDraftSearch("");
          setSearch("");
          setStatusFilter("all");
        },
      });
      return;
    }

    const data = {};
    if (values.name !== category.name) data.name = values.name;
    if (values.description !== (category.description ?? null)) {
      data.description = values.description;
    }
    if (values.parentId !== (category.parentId ?? null)) {
      data.parentId = values.parentId;
    }

    if (Object.keys(data).length === 0) {
      setFormCategory(undefined);
      return;
    }

    updateCategory.mutate(
      { categoryId: category.id, data },
      { onSuccess: () => setFormCategory(undefined) }
    );
  }

  function handleToggleCategory(category) {
    setCategoryToToggle(category);
  }

  function confirmCategoryToggle() {
    if (!categoryToToggle) return;

    toggleCategory.mutate(categoryToToggle.id, {
      onSuccess: () => setCategoryToToggle(null),
    });
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Store
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            Categories
          </h1>
          <p className="text-sm leading-6 text-zinc-600">
            Organize the categories and subcategories shown in your store.
          </p>
        </div>
        {!isFormOpen && (
          <Button type="button" onClick={() => setFormCategory(null)}>
            <Plus aria-hidden="true" />
            Add category
          </Button>
        )}
      </header>

      {isFormOpen && (
        <CategoryForm
          key={formCategory?.id ?? "new-category"}
          category={formCategory}
          categories={categories}
          isPending={isSaving}
          onCancel={() => setFormCategory(undefined)}
          onSubmit={handleCategorySubmit}
        />
      )}

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-200 bg-white p-4">
        <form
          className="flex min-w-56 flex-1 items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(draftSearch.trim());
          }}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <label htmlFor="category-search" className="text-sm font-medium">
              Search categories
            </label>
            <Input
              id="category-search"
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              placeholder="Name or slug"
            />
          </div>
          <Button type="submit" variant="outline" aria-label="Search categories">
            <Search aria-hidden="true" />
            Search
          </Button>
        </form>

        <div className="w-full space-y-2 sm:w-44">
          <label htmlFor="category-status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="category-status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {categoriesQuery.isPending ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
          Loading categories…
        </div>
      ) : categoriesQuery.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-white p-6 text-center"
        >
          <p className="text-sm text-destructive">
            {getApiErrorMessage(categoriesQuery.error)}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => categoriesQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center">
          <p className="font-medium text-zinc-900">No categories found</p>
          <p className="mt-1 text-sm text-zinc-600">
            Create a category or adjust the search and status filters.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Slug
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Parent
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
              {categories.map((category) => (
                <tr key={category.id} className="align-middle">
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {category.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{category.slug}</td>
                  <td className="px-4 py-3 text-zinc-600">
                    {category.parentId
                      ? parentNames.get(category.parentId) ?? "Unknown parent"
                      : "Top-level"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        category.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setFormCategory(category)}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={toggleCategory.isPending}
                        onClick={() => handleToggleCategory(category)}
                      >
                        {category.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(categoryToToggle)}
        onOpenChange={(open) => {
          if (!open && !toggleCategory.isPending) {
            setCategoryToToggle(null);
          }
        }}
        title={`${categoryToToggle?.isActive ? "Deactivate" : "Activate"} category?`}
        description={
          categoryToToggle?.isActive
            ? (childCounts.get(categoryToToggle.id) ?? 0) > 0
              ? `Deactivating "${categoryToToggle.name}" will also deactivate its subcategories.`
              : `"${categoryToToggle.name}" will no longer be shown in the storefront.`
            : `"${categoryToToggle?.name}" will be shown in the storefront.`
        }
        confirmLabel={categoryToToggle?.isActive ? "Deactivate" : "Activate"}
        confirmVariant={categoryToToggle?.isActive ? "destructive" : "default"}
        isPending={toggleCategory.isPending}
        onConfirm={confirmCategoryToggle}
      />
    </section>
  );
}
