"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddCartItem } from "@/features/cart/hooks/use-add-cart-item";
import { getProductMediaUrl, isVideoMedia } from "@/features/products/lib/product-media";

function getAttributeLabel(attribute) {
  return attribute
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function getVariantAttributes(variants) {
  const attributes = new Map();

  for (const variant of variants) {
    for (const [name, value] of Object.entries(
      variant.variantAttributes ?? {}
    )) {
      if (
        value === null ||
        value === undefined ||
        !["string", "number", "boolean"].includes(typeof value)
      ) {
        continue;
      }

      const options = attributes.get(name) ?? new Set();
      options.add(String(value));
      attributes.set(name, options);
    }
  }

  return Array.from(attributes, ([name, options]) => ({
    name,
    label: getAttributeLabel(name),
    options: Array.from(options),
  }));
}

function getInitialVariant(variants) {
  return (
    variants.find(
      (variant) => variant.isActive !== false && Number(variant.stock) > 0
    ) ??
    variants.find((variant) => variant.isActive !== false) ??
    null
  );
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

function ProductGallery({ product }) {
  const media = (product.upload ?? [])
    .filter((path) => typeof path === "string")
    .map((path) => ({
      path,
      url: getProductMediaUrl(path),
      isVideo: isVideoMedia(path),
    }));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedMedia = media[selectedIndex];

  return (
    <div
      className={`grid self-start gap-3 ${
        media.length > 1 ? "md:grid-cols-[5rem_minmax(0,1fr)]" : ""
      }`}
    >
      {media.length > 1 && (
        <div className="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col">
          {media.map((item, index) => (
            <Button
              key={item.path}
              type="button"
              variant="outline"
              aria-label={`View product media ${index + 1}`}
              aria-pressed={selectedIndex === index}
              onClick={() => setSelectedIndex(index)}
              className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-md p-0 ${
                selectedIndex === index ? "ring-2 ring-primary" : ""
              }`}
            >
              {item.isVideo ? (
                <span className="flex h-full w-full items-center justify-center bg-zinc-100">
                  <Play size={20} aria-hidden="true" />
                </span>
              ) : (
                <Image
                  src={item.url}
                  alt={`${product.name} view ${index + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                  unoptimized
                />
              )}
            </Button>
          ))}
        </div>
      )}

      <div className="relative order-1 aspect-[5/4] w-full overflow-hidden rounded-lg bg-zinc-100 md:order-2">
        {selectedMedia ? (
          selectedMedia.isVideo ? (
            <video
              key={selectedMedia.url}
              src={selectedMedia.url}
              controls
              playsInline
              className="h-full w-full object-contain"
            >
              Your browser does not support video playback.
            </video>
          ) : (
            <Image
              src={selectedMedia.url}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain"
              priority
              unoptimized
            />
          )
        ) : (
          <div
            role="img"
            aria-label={`${product.name} image unavailable`}
            className="flex h-full items-center justify-center text-sm text-zinc-500"
          >
            No product media available
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductDetails({ product }) {
  const addCartItem = useAddCartItem();
  const variants = (product.variants ?? []).filter(
    (variant) => variant.isActive !== false
  );
  const attributes = getVariantAttributes(variants);
  const initialVariant = getInitialVariant(variants);
  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariant?.id
  );
  const [quantity, setQuantity] = useState(1);
  const selectedVariant = variants.find(
    (variant) => variant.id === selectedVariantId
  );
  const stock = Number(selectedVariant?.stock ?? 0);

  function selectAttribute(name, value) {
    const currentAttributes = selectedVariant?.variantAttributes ?? {};
    const candidates = variants.filter(
      (variant) =>
        String(variant.variantAttributes?.[name]) === value
    );
    const nextVariant =
      candidates.find((variant) =>
        Object.entries(currentAttributes).every(
          ([attribute, selectedValue]) =>
            attribute === name ||
            String(variant.variantAttributes?.[attribute]) ===
              String(selectedValue)
        )
      ) ??
      candidates.find((variant) => Number(variant.stock) > 0) ??
      candidates[0];

    if (nextVariant) {
      setSelectedVariantId(nextVariant.id);
      setQuantity(1);
    }
  }

  function isOptionInStock(name, value) {
    return variants.some(
      (variant) =>
        String(variant.variantAttributes?.[name]) === value &&
        Number(variant.stock) > 0
    );
  }

  function handleAddToCart() {
    if (!selectedVariant || stock < 1) return;

    addCartItem.mutate({
      productVariantId: selectedVariant.id,
      quantity,
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,1fr)] lg:gap-12">
      <ProductGallery product={product} />

      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {product.name}
          </h1>
          {selectedVariant && (
            <p className="text-sm text-muted-foreground">
              SKU: {selectedVariant.sku}
            </p>
          )}
          {selectedVariant && (
            <p className="text-lg font-medium">
              {formatPrice(selectedVariant.price)}
            </p>
          )}
        </header>

        {attributes.map(({ name, label, options }) => (
          <fieldset key={name} className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-[0.18em]">
              {label}
              {selectedVariant?.variantAttributes?.[name] !== undefined &&
                `: ${selectedVariant.variantAttributes[name]}`}
            </legend>
            <div className="flex flex-wrap gap-2">
              {options.map((option) => {
                const isSelected =
                  String(selectedVariant?.variantAttributes?.[name]) === option;

                return (
                  <Button
                    key={option}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    aria-pressed={isSelected}
                    disabled={!isOptionInStock(name, option)}
                    onClick={() => selectAttribute(name, option)}
                  >
                    {option}
                  </Button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em]">
            Quantity
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            >
              <Minus aria-hidden="true" />
            </Button>
            <span className="min-w-8 text-center" aria-live="polite">
              {quantity}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Increase quantity"
              disabled={quantity >= stock}
              onClick={() =>
                setQuantity((current) => Math.min(stock, current + 1))
              }
            >
              <Plus aria-hidden="true" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {stock > 0 ? `${stock} available` : "Out of stock"}
            </span>
          </div>
        </div>

        <Button
          type="button"
          className="w-full"
          size="lg"
          disabled={!selectedVariant || stock < 1 || addCartItem.isPending}
          onClick={handleAddToCart}
        >
          {addCartItem.isPending ? "Adding…" : "Add to cart"}
        </Button>

        <details className="border-y border-border py-4">
          <summary className="cursor-pointer text-sm font-semibold uppercase tracking-[0.16em]">
            Description
          </summary>
          <p className="whitespace-pre-line pt-4 text-sm leading-6 text-muted-foreground">
            {product.description || "No description is available."}
          </p>
        </details>
      </div>
    </div>
  );
}
