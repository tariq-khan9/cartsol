import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ShopContext = {
  shopId: string;
  shopName: string;
  description: string | null;
  timezone: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: "OWNER" | "OPERATOR";
};

export type ShopContextResult =
  | {
      status: "ok";
      context: ShopContext;
    }
  | {
      status: "unauthenticated";
    }
  | {
      status: "no-membership";
    }
  | {
      status: "access-denied";
      reason:
        | "multiple-memberships"
        | "disabled-membership"
        | "deactivated-shop";
    };

export async function getShopContext(): Promise<ShopContextResult> {
  // 1. Get the authenticated user's session.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { status: "unauthenticated" };
  }

  // 2. Find the user's membership and associated shop.
  // We fetch at most two records to detect unexpected duplicates.
  const memberships = await prisma.membership.findMany({
    where: {
      userId: session.user.id,
    },
    take: 2,
    orderBy: {
      createdAt: "asc",
    },
    select: {
      shopId: true,
      role: true,
      disabledAt: true,
      shop: {
        select: {
          id: true,
          name: true,
          description: true,
          timezone: true,
          deactivatedAt: true,
        },
      },
    },
  });

  // 3. User has not created or joined a shop.
  if (memberships.length === 0) {
    return { status: "no-membership" };
  }

  // 4. V1 supports one shop membership per user.
  // Do not silently select one if the database contains duplicates.
  if (memberships.length > 1) {
    return {
      status: "access-denied",
      reason: "multiple-memberships",
    };
  }

  const membership = memberships[0];

  // 5. Check whether the membership is disabled.
  if (membership.disabledAt !== null) {
    return {
      status: "access-denied",
      reason: "disabled-membership",
    };
  }

  // 6. Check whether the shop itself is deactivated.
  if (membership.shop.deactivatedAt !== null) {
    return {
      status: "access-denied",
      reason: "deactivated-shop",
    };
  }

  // 7. Return the trusted shop context.
  return {
    status: "ok",
    context: {
      shopId: membership.shop.id,
      shopName: membership.shop.name,
      description: membership.shop.description,
      timezone: membership.shop.timezone,
      userId: session.user.id,
      userName: session.user.name,
      userEmail: session.user.email,
      role: membership.role,
    },
  };
}
