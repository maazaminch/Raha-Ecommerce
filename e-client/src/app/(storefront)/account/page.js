import AuthLanding from "@/features/auth/components/auth-landing";

export default function AccountPage() {
  return (
    <main className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center sm:px-6 lg:px-8">
      <AuthLanding requiredRole="user" />
    </main>
  );
}
