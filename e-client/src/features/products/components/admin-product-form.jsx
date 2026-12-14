"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Plus, Sparkles, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductVariantFields from "@/features/products/components/product-variant-fields";
import {
  adminProductFormSchema,
} from "@/features/products/lib/admin-product-schemas";
import {
  getProductMediaUrl,
  isVideoMedia,
} from "@/features/products/lib/product-media";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

const MAX_MEDIA_FILES = 20;
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
]);

function getAttributeFormValue(value) {
  if (typeof value === "number") {
    return { value: String(value), valueType: "number" };
  }
  if (typeof value === "boolean") {
    return { value: String(value), valueType: "boolean" };
  }
  if (typeof value === "string") {
    return { value, valueType: "text" };
  }
  return { value: JSON.stringify(value), valueType: "json" };
}

function getDefaultValues(product) {
  return {
    name: product?.name ?? "",
    categoryId: product?.categoryId ?? "",
    description: product?.description ?? "",
    variants:
      product?.variants?.map((variant) => ({
        variantId: variant.id,
        sku: variant.sku,
        price: Number(variant.price),
        stock: Number(variant.stock),
        isActive: variant.isActive !== false,
        attributes: Object.entries(variant.variantAttributes ?? {}).map(
          ([key, value]) => ({
            key,
            ...getAttributeFormValue(value),
          })
        ),
      })) ?? [
        {
          sku: "",
          price: 0,
          stock: 0,
          isActive: true,
          attributes: [],
        },
      ],
  };
}

function toAttributeValue(attribute) {
  switch (attribute.valueType) {
    case "number":
      return Number(attribute.value);
    case "boolean":
      return attribute.value.toLowerCase() === "true";
    case "json":
      return JSON.parse(attribute.value);
    default:
      return attribute.value;
  }
}

function toProductVariant(variant) {
  const variantAttributes = {};
  for (const attribute of variant.attributes) {
    if (!attribute.key && !attribute.value) continue;
    variantAttributes[attribute.key] = toAttributeValue(attribute);
  }

  return {
    ...(variant.variantId ? { id: variant.variantId } : {}),
    sku: variant.sku,
    price: variant.price,
    stock: variant.stock,
    isActive: variant.isActive,
    variantAttributes,
  };
}

function areAttributesEqual(left = {}, right = {}) {
  const sortEntries = (attributes) =>
    Object.entries(attributes).sort(([first], [second]) =>
      first.localeCompare(second)
    );

  return (
    JSON.stringify(sortEntries(left)) === JSON.stringify(sortEntries(right))
  );
}

function areVariantsEqual(formVariants, productVariants) {
  if (formVariants.length !== productVariants.length) return false;

  return formVariants.every((formVariant, index) => {
    const next = toProductVariant(formVariant);
    const current = productVariants[index];

    return (
      next.id === current.id &&
      next.sku === current.sku &&
      next.price === Number(current.price) &&
      next.stock === Number(current.stock) &&
      next.isActive === (current.isActive !== false) &&
      areAttributesEqual(next.variantAttributes, current.variantAttributes)
    );
  });
}

function getCategoryLabel(category, categoriesById) {
  const parent = category.parentId
    ? categoriesById.get(category.parentId)
    : null;
  return parent ? `${parent.name} / ${category.name}` : category.name;
}

export default function AdminProductForm({
  product,
  categories,
  activeCategories,
  isPending,
  isGeneratingDescription,
  onCancel,
  onGenerateDescription,
  onSubmit,
}) {
  const [mediaPaths, setMediaPaths] = useState(product?.upload ?? []);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [mediaError, setMediaError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const categoriesById = new Map(
    categories.map((category) => [category.id, category])
  );
  const currentCategory = categories.find(
    (category) => category.id === product?.categoryId
  );
  const currentCategoryIsSelectable = activeCategories.some(
    (category) => category.id === product?.categoryId
  );
  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminProductFormSchema),
    defaultValues: getDefaultValues(product),
  });
  const productName = useWatch({ control, name: "name" });
  const {
    fields: variants,
    append,
    remove,
  } = useFieldArray({ control, name: "variants" });

  function handleMediaSelect(event) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setMediaError("");

    const invalidFile = files.find(
      (file) =>
        !ACCEPTED_MEDIA_TYPES.has(file.type) || file.size > MAX_FILE_SIZE
    );
    if (invalidFile) {
      setMediaError(
        `${invalidFile.name} is not a supported image/video or exceeds 20 MB.`
      );
      return;
    }

    if (mediaPaths.length + pendingFiles.length + files.length > MAX_MEDIA_FILES) {
      setMediaError(`A product can have at most ${MAX_MEDIA_FILES} media files.`);
      return;
    }

    setPendingFiles((current) => [...current, ...files]);
  }

  async function handleFormSubmit(values) {
    const variantsToSave = values.variants.map(toProductVariant);
    const data = {};

    if (!product) {
      data.name = values.name;
      data.categoryId = values.categoryId;
      data.description = values.description;
      data.upload = mediaPaths;
      data.variants = variantsToSave;
    } else {
      if (values.name !== product.name) data.name = values.name;
      if (values.categoryId !== product.categoryId) {
        data.categoryId = values.categoryId;
      }
      if (values.description !== (product.description ?? null)) {
        data.description = values.description;
      }
      if (
        JSON.stringify(mediaPaths) !== JSON.stringify(product.upload ?? []) ||
        pendingFiles.length > 0
      ) {
        data.upload = mediaPaths;
      }
      if (!areVariantsEqual(values.variants, product.variants ?? [])) {
        data.variants = variantsToSave;
      }
    }

    const created = await onSubmit(data, pendingFiles);
    if (created && !product) {
      reset(getDefaultValues());
      setMediaPaths([]);
      setPendingFiles([]);
      setMediaError("");
    }
  }

  async function handleGenerateDescription() {
    setDescriptionError("");

    const values = getValues();
    const selectedCategory = categoriesById.get(values.categoryId);

    try {
      const result = await onGenerateDescription({
        name: values.name,
        category: selectedCategory
          ? getCategoryLabel(selectedCategory, categoriesById)
          : "",
        variants: values.variants.flatMap(({ attributes = [] }) =>
          attributes
            .filter(({ key, value }) => key.trim() && value.trim())
            .map(({ key, value }) => `${key}: ${value}`)
        ),
        draft: values.description ?? "",
      });

      setValue("description", result.description, {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch (error) {
      setDescriptionError(getApiErrorMessage(error));
    }
  }

  return (
    <form
      className="space-y-6"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/admin/products"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "-ml-2",
            })}
          >
            <ArrowLeft aria-hidden="true" />
            Products
          </Link>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Catalog
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              {product ? "Edit product" : "Create product"}
            </h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : product ? "Save changes" : "Create product"}
          </Button>
        </div>
      </header>

      <section className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
        <div>
          <h2 className="font-semibold text-zinc-950">Product details</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Each product belongs to one category and is displayed under that
            category in the store.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="product-name" className="text-sm font-medium">
              Product name
            </label>
            <Input
              id="product-name"
              maxLength={150}
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="product-category" className="text-sm font-medium">
              Category
            </label>
            <select
              id="product-category"
              className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-invalid={Boolean(errors.categoryId)}
              {...register("categoryId")}
            >
              <option value="">Choose a category</option>
              {currentCategory && !currentCategoryIsSelectable && (
                <option value={currentCategory.id} disabled>
                  {getCategoryLabel(currentCategory, categoriesById)} (inactive)
                </option>
              )}
              {activeCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {getCategoryLabel(category, categoriesById)}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-sm text-destructive">
                {errors.categoryId.message}
              </p>
            )}
          </div>
        </div>

        {activeCategories.length === 0 && !product && (
          <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Create an active category before adding products.{" "}
            <Link href="/admin/categories" className="font-medium underline">
              Manage categories
            </Link>
          </p>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="product-description"
              className="text-sm font-medium"
            >
              Description
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isGeneratingDescription || !productName?.trim()}
              onClick={handleGenerateDescription}
            >
              <Sparkles aria-hidden="true" />
              {isGeneratingDescription ? "Generating…" : "Generate description"}
            </Button>
          </div>
          {descriptionError && (
            <p role="alert" className="text-sm text-destructive">
              {descriptionError}
            </p>
          )}
          <textarea
            id="product-description"
            rows={5}
            maxLength={10000}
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
      </section>

      <section className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
        <div>
          <h2 className="font-semibold text-zinc-950">Product media</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Add up to 20 JPEG, PNG, WebP, MP4, or WebM files (20 MB each).
          </p>
        </div>

        <label
          htmlFor="product-media"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-50"
        >
          <Plus aria-hidden="true" size={16} />
          Add media
        </label>
        <input
          id="product-media"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
          className="sr-only"
          onChange={handleMediaSelect}
        />
        {mediaError && (
          <p role="alert" className="text-sm text-destructive">
            {mediaError}
          </p>
        )}

        {(mediaPaths.length > 0 || pendingFiles.length > 0) && (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {mediaPaths.map((path, index) => {
              const mediaUrl = getProductMediaUrl(path);
              const video = isVideoMedia(path);

              return (
                <li
                  key={`${path}-${index}`}
                  className="flex min-w-0 items-center gap-3 rounded-md border border-zinc-200 p-2"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded bg-zinc-100">
                    {video ? (
                      <video
                        src={mediaUrl}
                        aria-label={`Product video ${index + 1}`}
                        className="size-full object-cover"
                      />
                    ) : (
                      <Image
                        src={mediaUrl}
                        alt={`Product media ${index + 1}`}
                        fill
                        sizes="64px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm text-zinc-700">
                    {path.split("/").pop()}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove product media ${index + 1}`}
                    onClick={() =>
                      setMediaPaths((current) =>
                        current.filter((_, pathIndex) => pathIndex !== index)
                      )
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
            {pendingFiles.map((file, index) => (
              <li
                key={`${file.name}-${file.lastModified}-${index}`}
                className="flex min-w-0 items-center gap-3 rounded-md border border-dashed border-zinc-300 p-2"
              >
                <span className="flex size-16 shrink-0 items-center justify-center rounded bg-zinc-100 text-xs font-medium text-zinc-500">
                  {file.type.startsWith("video/") ? "VIDEO" : "IMAGE"}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-zinc-700">
                  {file.name}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setPendingFiles((current) =>
                      current.filter((_, fileIndex) => fileIndex !== index)
                    )
                  }
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-zinc-500">
          {mediaPaths.length + pendingFiles.length} of {MAX_MEDIA_FILES} files
        </p>
      </section>

      <section className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-zinc-950">Variants</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Each variant has its own SKU, price, stock, and optional
              key/value options.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              append({
                sku: "",
                price: 0,
                stock: 0,
                isActive: true,
                attributes: [],
              })
            }
          >
            <Plus aria-hidden="true" />
            Add variant
          </Button>
        </div>

        {errors.variants?.message && (
          <p role="alert" className="text-sm text-destructive">
            {errors.variants.message}
          </p>
        )}

        <div className="space-y-4">
          {variants.map((field, index) => (
            <ProductVariantFields
              key={field.id}
              control={control}
              errors={errors}
              field={field}
              index={index}
              register={register}
              canRemove={variants.length > 1}
              onRemove={() => remove(index)}
            />
          ))}
        </div>
      </section>

      <footer className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : product ? "Save changes" : "Create product"}
        </Button>
      </footer>
    </form>
  );
}
