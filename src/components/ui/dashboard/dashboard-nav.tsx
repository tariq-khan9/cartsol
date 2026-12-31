"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Settings } from "lucide-react";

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

type DashboardNavProps = {
  mobile?: boolean;
};

export default function DashboardNav({ mobile = false }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav
      className={
        mobile
          ? "flex gap-2 overflow-x-auto border-t px-4 py-2 md:hidden"
          : "flex-1 space-y-1 p-3"
      }
    >
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={[
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              mobile && "shrink-0",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
