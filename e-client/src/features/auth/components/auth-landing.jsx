"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/use-auth";

export default function AuthLanding({ requiredRole }) {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }

    if (user.role !== requiredRole) {
      router.replace(user.role === "admin" ? "/admin" : "/account");
    }
  }, [isLoading, requiredRole, router, user]);

  function handleSignOut() {
    logout.mutate(undefined, {
      onSuccess: () => {
        router.replace("/sign-in");
        router.refresh();
      },
    });
  }

  if (isLoading || !user || user.role !== requiredRole) {
    return <p className="py-16 text-center text-muted-foreground">Loading…</p>;
  }

  const isAdmin = requiredRole === "admin";

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle className="text-2xl">
          {isAdmin ? "Admin access" : "Your account"}
        </CardTitle>
        <CardDescription>
          {isAdmin
            ? "You are signed in with the seeded admin account."
            : "Your Raha account details."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="font-medium">Name</dt>
            <dd className="text-muted-foreground">{user.name}</dd>
          </div>
          <div>
            <dt className="font-medium">Email</dt>
            <dd className="text-muted-foreground">{user.email}</dd>
          </div>
          {user.contact && (
            <div>
              <dt className="font-medium">Phone</dt>
              <dd className="text-muted-foreground">{user.contact}</dd>
            </div>
          )}
        </dl>

        {isAdmin && (
          <p className="text-sm text-muted-foreground">
            Product and category management can be added here next.
          </p>
        )}

        {!isAdmin && (
          <Link
            href="/account/orders"
            className={buttonVariants({ variant: "outline" })}
          >
            View my orders
          </Link>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          disabled={logout.isPending}
        >
          Sign out
        </Button>
      </CardContent>
    </Card>
  );
}
