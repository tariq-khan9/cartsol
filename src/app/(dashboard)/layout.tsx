import type { ReactNode } from "react";

import { redirect } from "next/navigation";
import { LayoutDashboard, Settings, ShoppingBag } from "lucide-react";

import { getShopContext } from "@/lib/server/shop-context";
import SignOutButton from "./dashboard/signout-button";
import DashboardNav from "@/components/ui/dashboard/dashboard-nav";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const result = await getShopContext();

  if (result.status === "unauthenticated") {
    redirect("/login");
  }

  if (result.status === "no-membership") {
    redirect("/onboarding");
  }

  if (result.status === "access-denied") {
    return (
      <main className="flex min-h-screen items-center justify-center p-5">
        <div className="w-full max-w-md rounded-xl border bg-card p-6 text-center">
          <h1 className="text-xl font-semibold">Access restricted</h1>

          <p className="mt-3 text-sm text-muted-foreground">
            Your account cannot currently access this shop workspace. Please
            contact support if you believe this is a mistake.
          </p>
        </div>
      </main>
    );
  }

  const { context } = result;

  const navigation = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Shop settings",
      href: "/settings/shop",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-sidebar md:flex md:flex-col">
        {/* Branding */}
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="size-5" />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Cart<span className="text-brand-amber">sol</span>
          </span>
        </div>

        {/* Current shop */}
        <div className="border-b p-4">
          <p className="text-xs font-medium text-brand-amber">CURRENT SHOP</p>

          <p className="mt-1 truncate font-semibold">{context.shopName}</p>
        </div>

        {/* Navigation */}
        <DashboardNav />
        {/* User information */}
        <div className="border-t p-4">
          <p className="truncate text-sm font-medium">{context.userName}</p>

          <p className="truncate text-xs text-muted-foreground">
            {context.userEmail}
          </p>

          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="md:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            {/* Mobile branding */}
            <div className="flex items-center gap-2 md:hidden">
              <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <ShoppingBag className="size-4" />
              </div>

              <span className="font-bold tracking-tight">
                Cart<span className="text-brand-amber">sol</span>
              </span>
            </div>

            {/* Desktop shop name */}
            <div className="hidden text-sm font-medium text-muted-foreground md:block">
              {context.shopName}
            </div>

            {/* Mobile sign out */}
            <div className="md:hidden">
              <SignOutButton />
            </div>

            {/* Desktop user email */}
            <div className="hidden text-sm text-muted-foreground md:block">
              {context.userEmail}
            </div>
          </div>

          {/* Mobile navigation */}
          <DashboardNav mobile />
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
