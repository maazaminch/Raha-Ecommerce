export default function AdminPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Overview
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          Store management
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-zinc-600">
          Manage your Raha catalog and orders from one place.
        </p>
      </header>

      <div className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-zinc-900">
          Welcome to your admin workspace
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Use Categories in the sidebar to manage your store. More admin tools
          are coming soon.
        </p>
      </div>
    </section>
  );
}
