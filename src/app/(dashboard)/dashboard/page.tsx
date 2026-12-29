import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignOutButton from "./signout-button";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const membership = await prisma.membership.findFirst({
    where: {
      userId: session.user.id,
    },
    select: {
      shop: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!membership) {
    redirect("/onboarding");
  }

  return (
    <main className="min-h-screen p-5 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between border-b pb-5">
          <div>
            <h1 className="text-xl font-semibold">Cartsol</h1>
            <p className="text-sm text-muted-foreground">Seller Dashboard</p>
          </div>

          <SignOutButton />
        </header>

        <section className="mt-8">
          <p className="text-sm text-muted-foreground">Welcome back,</p>

          <h2 className="mt-1 text-2xl font-semibold">{session.user.name}</h2>

          <div className="mt-6 rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Your shop</p>

            <h3 className="mt-2 text-xl font-semibold">
              {membership.shop.name}
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              {session.user.email}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
