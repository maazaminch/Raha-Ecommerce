import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { getProductMediaUrl } from "@/features/products/lib/product-media";

const imageExtensions = /\.(jpe?g|png|webp|gif|avif)$/i;

function getProductImage(product) {
  if (!Array.isArray(product.upload)) return null;

  const imagePath = product.upload.find(
    (path) => typeof path === "string" && imageExtensions.test(path)
  );

  if (!imagePath) return null;

  return getProductMediaUrl(imagePath);
}

function getStartingPrice(product) {
  const prices = (product.variants ?? [])
    .filter((variant) => variant.isActive !== false)
    .map((variant) => Number(variant.price))
    .filter(Number.isFinite);

  if (!prices.length) return null;

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Math.min(...prices));
}

export default function ProductCard({ product }) {
  const image = getProductImage(product);
  const startingPrice = getStartingPrice(product);

  return (
    <article className="min-w-0">
      <Link
        href={`/products/${product.id}`}
        className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Card className="gap-0 rounded-lg border-0 bg-transparent py-0 shadow-none ring-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-zinc-100">
            {image ? (
              <Image
                src={image}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 18vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                unoptimized
              />
            ) : (
              <div
                aria-label={`${product.name} image unavailable`}
                role="img"
                className="flex h-full items-center justify-center px-4 text-center text-sm text-zinc-500"
              >
                No product image
              </div>
            )}
          </div>
          <CardContent className="space-y-1 px-0 pt-3">
            <CardTitle className="truncate text-sm font-medium">
              {product.name}
            </CardTitle>
            <CardDescription>
              {startingPrice ?? "Price unavailable"}
            </CardDescription>
          </CardContent>
        </Card>
      </Link>
    </article>
  );
}
