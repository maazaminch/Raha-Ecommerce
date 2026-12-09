"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";

export default function CategoryDropdown({ category, subcategories }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`category-menu-${category.id}`}
        className="flex items-center gap-1 rounded-md px-3 py-2 font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
      >
        {category.name}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id={`category-menu-${category.id}`}
        className={`absolute left-0 top-full z-30 mt-1 min-w-48 rounded-md border border-zinc-200 bg-white p-1 shadow-lg ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <Link
          href={`/collections/${category.slug}`}
          className="block rounded px-3 py-2 font-medium text-zinc-900 hover:bg-zinc-100"
          onClick={() => setIsOpen(false)}
        >
          All {category.name}
        </Link>
        {subcategories.length > 0 && (
          <div className="my-1 border-t border-zinc-100 pt-1">
            {subcategories.map((child) => (
              <Link
                key={child.id}
                href={`/collections/${child.slug}`}
                className="block rounded px-3 py-2 text-zinc-700 hover:bg-zinc-100 hover:text-black"
                onClick={() => setIsOpen(false)}
              >
                {child.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
