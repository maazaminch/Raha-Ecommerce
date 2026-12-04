"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";

export default function AccountLink() {
  const { user } = useAuth();
  const href = user ? (user.role === "admin" ? "/admin" : "/account") : "/sign-in";
  const label = user ? (user.role === "admin" ? "Admin" : "Account") : "Sign in";

  return (
    <Link
      href={href}
      aria-label={label}
      className={buttonVariants({
        variant: "ghost",
        size: "sm",
        className: "px-2 text-zinc-800",
      })}
    >
      <UserRound size={20} aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
