import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function getPageNumber(value) {
  if (typeof value !== "string") return 1;

  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export default function ProductPagination({
  currentPage,
  totalPages,
  previousHref,
  nextHref,
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Product pagination"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-zinc-600">
        Page {currentPage} of {totalPages}
      </p>
      <div className="flex gap-2">
        {previousHref && (
          <Link
            href={previousHref}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Previous
          </Link>
        )}
        {nextHref && (
          <Link
            href={nextHref}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Next
          </Link>
        )}
      </div>
    </nav>
  );
}
