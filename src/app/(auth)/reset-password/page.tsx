"use client";

import { Suspense, useState, type ComponentProps, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
        {...props}
      />
    </div>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password"));
    setError("");

    if (password !== formData.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);

    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (error) {
        setError(error.message || "Unable to reset password.");
        setPending(false);
        return;
      }

      // Stay in the pending state while the login page loads
      router.replace("/login?password-reset=1");
    } catch {
      setError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center p-6">
      <h1 className="mb-6 text-2xl font-semibold">Reset your password</h1>

      {token ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field id="password" label="New password" />
          <Field id="confirmPassword" label="Confirm new password" />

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
            {pending ? "Updating..." : "Reset password"}
          </button>
        </form>
      ) : (
        <p role="alert" className="text-sm text-red-600">
          This reset link is invalid or has expired.
        </p>
      )}

      <Link
        href="/forgot-password"
        className="mt-6 text-center text-sm text-teal-700 hover:underline"
      >
        Request a new link
      </Link>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
