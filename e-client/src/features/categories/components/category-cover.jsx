import { existsSync } from "node:fs";
import path from "node:path";
import Link from "next/link";

const categoryImageExtensions = [".avif", ".webp", ".jpg", ".jpeg", ".png"];

export function getCategoryCoverPath(category) {
  const encodedSlug = encodeURIComponent(category.slug);
  const imagesDirectory = path.join(process.cwd(), "public", "images");
  const extension = categoryImageExtensions.find((candidate) =>
    existsSync(path.join(imagesDirectory, `${category.slug}${candidate}`))
  );

  if (extension) {
    return `/images/${encodedSlug}${extension}`;
  }

  const categoryImagesDirectory = path.join(imagesDirectory, "categories");
  const nestedExtension = categoryImageExtensions.find((candidate) =>
    existsSync(
      path.join(categoryImagesDirectory, `${category.slug}${candidate}`)
    )
  );

  return nestedExtension
    ? `/images/categories/${encodedSlug}${nestedExtension}`
    : `/images/categories/${encodedSlug}.jpg`;
}

export default function CategoryCover({ category, className = "" }) {
  const coverPath = getCategoryCoverPath(category);

  return (
    <Link
      href={`/collections/${category.slug}`}
      className={`group relative flex min-h-72 items-end overflow-hidden rounded-xl bg-zinc-300 bg-cover bg-center p-6 text-white sm:min-h-96 sm:p-10 ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, rgb(0 0 0 / 55%), rgb(0 0 0 / 5%)), url("${coverPath}")`,
      }}
    >
      <div>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
          {category.name}
        </h2>
        <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">
          Shop this category
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
