"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Tags,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";

const navigationItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, available: true },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ClipboardList,
    available: true,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
    available: true,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: Tags,
    available: true,
  },
];

function AdminNavigation({ pathname, horizontal = false }) {
  return (
    <nav
      aria-label="Admin navigation"
      className={
        horizontal
          ? "flex min-w-max gap-2 px-4 py-3"
          : "space-y-1 px-3 py-5"
      }
    >
      {navigationItems.map(({ label, href, icon: Icon, available }) => {
        const isActive =
          pathname === href ||
          (href !== "/admin" && pathname.startsWith(`${href}/`));
        const itemClassName = `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? "bg-zinc-900 text-white"
            : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
        }`;

        if (!available) {
          return (
            <div
              key={href}
              aria-disabled="true"
              className={`${itemClassName} cursor-not-allowed opacity-55`}
              title="This section is not available yet"
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider">
                Soon
              </span>
            </div>
          );
        }

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={itemClassName}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function AdminLoadingState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <p className="text-sm text-zinc-600">Loading admin workspace…</p>
    </main>
  );
}

function AdminLayoutContent({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/sign-in");
    } else if (user.role !== "admin") {
      router.replace("/account");
    }
  }, [isLoading, router, user]);

  if (isLoading || !user || user.role !== "admin") {
    return <AdminLoadingState />;
  }

  function handleSignOut() {
    logout.mutate(undefined, {
      onSuccess: () => {
        router.replace("/sign-in");
        router.refresh();
      },
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/admin"
            className="flex shrink-0 items-center gap-3"
            aria-label="Raha admin overview"
          >
            <span className="text-xl font-bold tracking-[0.18em]">RAHA</span>
            <span className="border-l border-zinc-200 pl-3 text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">
              Admin
            </span>
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <span className="hidden max-w-48 truncate text-sm text-zinc-600 sm:inline">
              {user.name}
            </span>
            <Link
              href="/"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "gap-2",
              })}
            >
              <ExternalLink size={16} aria-hidden="true" />
              <span className="hidden sm:inline">View store</span>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-2"
              onClick={handleSignOut}
              disabled={logout.isPending}
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="hidden sm:inline">
                {logout.isPending ? "Signing out…" : "Sign out"}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:block">
          <p className="px-6 pt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            Store
          </p>
          <AdminNavigation pathname={pathname} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="overflow-x-auto border-b border-zinc-200 bg-white lg:hidden">
            <AdminNavigation pathname={pathname} horizontal />
          </div>

          <main className="mx-auto w-full max-w-[1600px] flex-1 p-5 sm:p-8">
            {children}
          </main>

          <footer className="border-t border-zinc-200 bg-white px-5 py-4 text-xs text-zinc-500 sm:px-8">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
              <span>Raha store management</span>
              <span>Admin workspace</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
          <p className="text-sm text-zinc-600">Loading admin workspace…</p>
        </main>
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}
