"use client";

import {
  Suspense,
  useEffect,
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

function Field({
  label,
  id,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        required
        className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
        {...props}
      />
    </div>
  );
}

function LogInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (searchParams.get("password-reset") === "1") {
      toast.success("Password changed successfully. Please log in.", {
        id: "password-reset",
      });
      router.replace("/login", { scroll: false });
    }
  }, [searchParams, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    setPending(true);

    try {
      const { error } = await authClient.signIn.email({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
      });

      if (error) {
        setError(
          error.code === "EMAIL_NOT_VERIFIED"
            ? "Please verify your email before logging in. Check your inbox for a verification link."
            : error.message || "Unable to log in.",
        );
        setPending(false);
        return;
      }

      // Stay in the pending state while the dashboard loads
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-sm p-6">
      <h1 className="mb-2 text-2xl font-semibold">Log in</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Welcome back! Enter your account details.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />

        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
        />

        <Link
          href="/forgot-password"
          className="self-end text-sm text-teal-700 hover:underline"
        >
          Forgot password?
        </Link>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link
          href="/signup"
          className="font-medium text-amber-600 hover:text-amber-700"
        >
          Create a shop
        </Link>
      </p>
    </main>
  );
}

export default function LogInPage() {
  return (
    <Suspense>
      <LogInForm />
    </Suspense>
  );
}
