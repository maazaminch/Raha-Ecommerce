"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminCategoryFormSchema } from "@/features/categories/lib/category-schemas";

export default function CategoryForm({
  category,
  categories,
  isPending,
  onCancel,
  onSubmit,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminCategoryFormSchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      parentId: category?.parentId ?? "",
    },
  });
  const hasChildren = categories.some(
    (item) => item.parentId === category?.id
  );
  const activeRootCategories = categories.filter(
    (item) =>
      !item.parentId && item.isActive && item.id !== category?.id
  );
  const selectedParent = categories.find(
    (item) => item.id === category?.parentId
  );

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(values, category))}
      className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6"
    >
      <div>
        <h2 className="text-base font-semibold text-zinc-950">
          {category ? "Edit category" : "Create category"}
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          The category URL slug is generated from its name.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="category-name" className="text-sm font-medium">
            Name
          </label>
          <Input
            id="category-name"
            autoComplete="off"
            maxLength={100}
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="category-parent" className="text-sm font-medium">
            Parent category
          </label>
          {hasChildren && (
            <>
              <input type="hidden" {...register("parentId")} />
              <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-600">
                Top-level category. Categories with subcategories must remain
                at the top level.
              </p>
            </>
          )}
          {!hasChildren && (
            <select
              id="category-parent"
              className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-invalid={Boolean(errors.parentId)}
              {...register("parentId")}
            >
              <option value="">Top-level category</option>
              {selectedParent && !selectedParent.isActive && (
                <option value={selectedParent.id} disabled>
                  {selectedParent.name} (inactive)
                </option>
              )}
              {activeRootCategories.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.name}
                </option>
              ))}
            </select>
          )}
          {errors.parentId && (
            <p className="text-sm text-destructive">
              {errors.parentId.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="category-description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="category-description"
          rows={4}
          maxLength={2000}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Saving…"
            : category
              ? "Save changes"
              : "Create category"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
