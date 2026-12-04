import { Suspense } from "react";
import AdminShell from "./admin-shell";

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
          <p className="text-sm text-zinc-600">Loading admin workspace…</p>
        </main>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
