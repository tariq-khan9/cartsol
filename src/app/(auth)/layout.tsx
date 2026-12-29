import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      <Link href="/" className="block">
        <Image
          src="/cartlogo.png"
          alt="Cartsol"
          width={360}
          height={120}
          priority
          className="h-auto w-32 sm:w-40 md:w-44 lg:w-48"
        />
      </Link>

      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
