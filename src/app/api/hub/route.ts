import { NextResponse } from "next/server";
import { z } from "zod";
import { createRestaurant } from "@/lib/db/repositories/admin";
import { handleApiError, getClientIp } from "@/lib/api-handler";
import { enforceRateLimit } from "@/lib/rate-limit";
import { operationalPinSchema } from "@/lib/validation";
import { listTablesForRestaurant } from "@/lib/db/repositories/restaurants";
import { getCurrentUser } from "@/lib/user-auth";

const createRestaurantSchema = z.object({
  name: z.string().min(2).max(80),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens."),
  tagline: z.string().max(120).default(""),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#E05C2A"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#1A4D3A"),
  logoIcon: z.enum(["flame", "leaf", "coffee", "fish", "wheat"]).nullable().default(null),
  logoUrl: z.string().max(5_600_000).regex(/^data:image\/(png|jpeg|webp);base64,/).nullable().default(null),
  heroImageUrl: z.string().max(5_600_000).regex(/^data:image\/(png|jpeg|webp);base64,/).nullable().default(null),
  heroAnnouncement: z.string().max(180).default(""),
  serviceFeePct: z.number().min(0).max(30).default(10),
  kitchenPin: operationalPinSchema,
  financialPin: operationalPinSchema,
  adminPin: operationalPinSchema,
  tables: z.array(z.object({
    label: z.string().trim().min(1).max(40),
    capacity: z.number().int().min(1).max(50),
    login: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9._-]+$/),
    password: z.string().min(8).max(100),
  })).min(1).max(30),
  managerName: z.string().trim().min(2).max(80),
  managerUsername: z.string().trim().min(3).max(60).regex(/^[a-zA-Z0-9._-]+$/),
  managerPassword: z.string().min(10).max(100),
}).superRefine(({ tables }, context) => {
  const seen = new Set<string>();
  tables.forEach((table, index) => {
    const login = table.login.toLowerCase();
    if (seen.has(login)) {
      context.addIssue({ code: "custom", path: ["tables", index, "login"], message: "Cada mesa precisa de um usuário diferente." });
    }
    seen.add(login);
  });
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "superadmin") {
      return NextResponse.json({ error: "Apenas o administrador da plataforma pode criar restaurantes." }, { status: 403 });
    }
    await enforceRateLimit(`hub-create:${user.id}:${getClientIp(request)}`, 10, 300);

    const body = createRestaurantSchema.parse(await request.json());

    const restaurantId = await createRestaurant({
      name: body.name,
      slug: body.slug,
      tagline: body.tagline,
      primaryColor: body.primaryColor,
      accentColor: body.accentColor,
      logoIcon: body.logoIcon,
      logoUrl: body.logoUrl,
      heroImageUrl: body.heroImageUrl,
      heroAnnouncement: body.heroAnnouncement,
      serviceFeePct: body.serviceFeePct,
      kitchenPin: body.kitchenPin,
      financialPin: body.financialPin,
      adminPin: body.adminPin,
      tables: body.tables,
      managerName: body.managerName,
      managerUsername: body.managerUsername,
      managerPassword: body.managerPassword,
    });

    const tables = await listTablesForRestaurant(restaurantId);
    return NextResponse.json({ restaurantId, slug: body.slug, firstTableToken: tables[0]?.qrToken }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
