"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleResend() {
    setPending(true);
    setMessage("");

    try {
      const { error } = await authClient.sendVerificationEmail({
        email,
        callbackURL: "/login?verified=1",
      });

      if (error) {
        setMessage(error.message || "Unable to send verification email.");
        return;
      }

      setMessage(
        "If your account needs verification, a new email has been sent.",
      );
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Verify your email</h1>

      <p className="text-muted-foreground">
        Check your inbox for a verification link from Cartsol. You must verify
        your email before logging in.
      </p>

      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email"
        className="rounded-md border p-3"
      />

      <button
        type="button"
        onClick={handleResend}
        disabled={pending || !email.trim()}
        className="rounded-md bg-primary p-3 text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Sending..." : "Resend verification email"}
      </button>

      {message && <p role="status">{message}</p>}
    </main>
  );
}
