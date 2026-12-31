import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import OnboardingForm from "./onboarding-form";

export default async function OnboardingPage() {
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
      shopId: true,
    },
  });

  if (membership) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto w-full max-w-md px-5 py-12 sm:py-20">
      <div className="rounded-xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-semibold text-amber-600">CARTSOL SETUP</p>

          <h1 className="mt-2 text-2xl font-semibold">Create your shop</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Let&apos;s get your business set up. Enter your shop name to
            continue.
          </p>
        </div>

        <OnboardingForm />
      </div>
    </main>
  );
}
