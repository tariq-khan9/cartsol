"use client";

import Link from "next/link";
import { useActionState } from "react";
//import { logInAction, type FormState } from "@/server/auth/actions";

//const initial: FormState = {};

export default function LogInPage() {
  //const [state, action, pending] = useActionState(logInAction, initial);
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-semibold">Log in</h1>
      <form className="flex flex-col gap-3">
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="rounded border p-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="rounded border p-2"
        />
      </form>
      <p className="mt-4 text-sm">
        New here?{" "}
        <Link href="/signup" className="underline">
          Create a shop
        </Link>
      </p>
    </main>
  );
}
