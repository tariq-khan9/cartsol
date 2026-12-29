"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ShopSchema } from "@/lib/validations/shop";

export type CreateShopState = { error?: string };

const TRIAL_DAYS = 14;

export async function createShopAction(
  _prev: CreateShopState,
  formData: FormData,
): Promise<CreateShopState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const parsed = ShopSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { shopName, description } = parsed.data;
  const userId = session.user.id;

  const created = await prisma.$transaction(
    async (tx) => {
      if (await tx.membership.findFirst({ where: { userId } })) return false; // one shop per user in v1
      await tx.shop.create({
        data: {
          name: shopName,
          description: description || null,
          memberships: { create: { userId, role: "OWNER" } },
          subscription: {
            create: {
              planCode: "STARTER",
              status: "TRIALING",
              trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86_400_000),
            },
          },
        },
      });
      return true;
    },
    { isolationLevel: "Serializable" },
  );
  if (!created) return { error: "You already have a shop." };
  redirect("/dashboard");
}
