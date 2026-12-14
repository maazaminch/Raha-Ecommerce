"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import AdminProductForm from "@/features/products/components/admin-product-form";
import {
  useAdminProduct,
  useAdminProductMutations,
} from "@/features/products/hooks/use-admin-products";
import { useAdminCategories } from "@/features/categories/hooks/use-admin-categories";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

function ProductEditorError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/30 bg-white p-6 text-center"
    >
      <p className="text-sm text-destructive">{message}</p>
      <Button
        type="button"
        variant="outline"
        className="mt-4"
        onClick={onRetry}
      >
        Try again
      </Button>
    </div>
  );
}

export default function AdminProductEditor({ productId }) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState("");
  const categoriesQuery = useAdminCategories({});
  const productQuery = useAdminProduct(productId);
  const { saveProduct, generateDescription } = useAdminProductMutations();

  if (
    categoriesQuery.isPending ||
    (productId && productQuery.isPending)
  ) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
        Loading product editor…
      </div>
    );
  }

  if (categoriesQuery.isError) {
    return (
      <ProductEditorError
        message={getApiErrorMessage(categoriesQuery.error)}
        onRetry={() => categoriesQuery.refetch()}
      />
    );
  }

  if (productId && productQuery.isError) {
    return (
      <ProductEditorError
        message={getApiErrorMessage(productQuery.error)}
        onRetry={() => productQuery.refetch()}
      />
    );
  }

  const categories = categoriesQuery.data ?? [];
  const categoriesById = new Map(
    categories.map((category) => [category.id, category])
  );
  const activeCategories = categories.filter((category) => {
    if (!category.isActive) return false;
    if (!category.parentId) return true;
    const parent = categoriesById.get(category.parentId);
    return Boolean(parent?.isActive && !parent.parentId);
  });
  const product = productQuery.data;

  async function handleSubmit(data, files) {
    setSubmitError("");
    if (product && Object.keys(data).length === 0 && files.length === 0) {
      router.replace("/admin/products");
      return;
    }

    try {
      await saveProduct.mutateAsync({
        productId: product?.id,
        data,
        files,
      });
      if (!product) return true;

      router.replace("/admin/products");
      return false;
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
      return false;
    }
  }

  return (
    <div className="space-y-4">
      {submitError && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-white p-3 text-sm text-destructive"
        >
          {submitError}
        </p>
      )}
      <AdminProductForm
        key={product?.id ?? "new-product"}
        product={product}
        categories={categories}
        activeCategories={activeCategories}
        isPending={saveProduct.isPending}
        onCancel={() => router.push("/admin/products")}
        onSubmit={handleSubmit}
        isGeneratingDescription={generateDescription.isPending}
        onGenerateDescription={(input) => generateDescription.mutateAsync(input)}
      />
    </div>
  );
}
