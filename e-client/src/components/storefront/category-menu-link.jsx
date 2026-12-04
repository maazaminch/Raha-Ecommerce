"use client";

import Link from "next/link";

export default function CategoryMenuLink({ href, className, children }) {
  return (
    <Link
      href={href}
      className={className}
      onClick={(event) => {
        const menu = event.currentTarget.closest("details");
        if (menu) menu.open = false;
      }}
    >
      {children}
    </Link>
  );
}
