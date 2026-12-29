import { z } from "zod";

export const ShopSchema = z.object({
  shopName: z
    .string()
    .trim()
    .min(2, "Shop name needs at least 2 characters.")
    .max(80, "Shop name can have at most 80 characters."),
  description: z
    .string()
    .trim()
    .max(300, "Description can have at most 300 characters.")
    .optional(),
});
