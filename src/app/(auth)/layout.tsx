import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      <Link href="/" className="text-3xl font-bold tracking-tight">
        <span className="text-primary">Cart</span>
        <span className="text-brand-amber">sol</span>
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
