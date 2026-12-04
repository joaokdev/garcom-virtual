import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/user-auth";
import { updateRestaurantBrand } from "@/lib/db/repositories/restaurants";
import { handleApiError } from "@/lib/api-handler";

const imageData = z.string().max(5_600_000).regex(/^data:image\/(png|jpeg|webp);base64,/).nullable();
const brandSchema = z.object({
  logoUrl: imageData,
  heroImageUrl: imageData,
  heroAnnouncement: z.string().max(180).nullable(),
});

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get("restaurantId") ?? "";
    if (user.role !== "superadmin" && !(user.role === "manager" && user.restaurantId === restaurantId)) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
    }
    const body = brandSchema.parse(await request.json());
    await updateRestaurantBrand(restaurantId, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
