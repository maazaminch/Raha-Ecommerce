"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { signUpSchema } from "@/features/auth/lib/auth-schemas";
import PasswordInput from "@/features/auth/components/password-input";

export default function SignUpForm() {
  const router = useRouter();
  const { register: registerAccount, user, isLoading } = useAuth();
  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      contact: "",
    },
  });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === "admin" ? "/admin" : "/");
    }
  }, [isLoading, router, user]);

  function onSubmit(userData) {
    const { confirmPassword, ...registrationData } = userData;
    registerAccount.mutate(registrationData, {
      onSuccess: () => {
        router.replace("/");
        router.refresh();
      },
    });
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">Create your account</CardTitle>
        <CardDescription>
          Register for a Raha customer account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="sign-up-name" className="text-sm font-medium">
              Name
            </label>
            <Input
              id="sign-up-name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...registerField("name")}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="sign-up-email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="sign-up-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...registerField("email")}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="sign-up-password" className="text-sm font-medium">
              Password
            </label>
            <PasswordInput
              id="sign-up-password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...registerField("password")}
            />
            {errors.password && (
              <p className="text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Use at least 8 characters.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="sign-up-confirm-password"
              className="text-sm font-medium"
            >
              Confirm password
            </label>
            <PasswordInput
              id="sign-up-confirm-password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...registerField("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="text-sm text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="sign-up-contact" className="text-sm font-medium">
              Phone number <span className="text-muted-foreground">(optional)</span>
            </label>
            <Input
              id="sign-up-contact"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.contact)}
              {...registerField("contact")}
            />
            {errors.contact && (
              <p className="text-sm text-destructive">
                {errors.contact.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || isSubmitting || registerAccount.isPending}
          >
            {isSubmitting || registerAccount.isPending
              ? "Creating account…"
              : "Create account"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t pt-4 text-sm">
        <p>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
