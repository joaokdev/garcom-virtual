import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceRateLimit } from "@/lib/rate-limit";
import { handleApiError, getClientIp } from "@/lib/api-handler";
import { getRestaurantBySlug, verifyTableCredentials } from "@/lib/db/repositories/restaurants";
import { createTableAuthSession, revokeTableAuthSession, tableCookieName } from "@/lib/table-auth";
import { cookies } from "next/headers";

const loginSchema = z.object({
  slug: z.string().min(1).max(60),
  tableToken: z.string().uuid(),
  username: z.string().trim().min(1).max(60),
  password: z.string().min(1).max(100),
});

export async function POST(request: Request) {
  try {
    await enforceRateLimit(`table-login-ip:${getClientIp(request)}`, 30, 60);
    const body = loginSchema.parse(await request.json());
    await enforceRateLimit(`table-login:${body.tableToken}:${body.username.toLowerCase()}`, 5, 300);

    const restaurant = await getRestaurantBySlug(body.slug);
    const table = restaurant
      ? await verifyTableCredentials(restaurant.id, body.tableToken, body.username, body.password)
      : null;
    if (!restaurant || !table) {
      return NextResponse.json({ error: "Usuário ou senha da mesa incorretos." }, { status: 401 });
    }

    const token = await createTableAuthSession(restaurant.id, table.id);
    const cookieStore = await cookies();
    cookieStore.set(tableCookieName(table.id), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 12 * 60 * 60,
      path: "/",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const body = z.object({ tableId: z.string().min(1).max(100) }).parse(await request.json());
    const cookieStore = await cookies();
    const name = tableCookieName(body.tableId);
    const token = cookieStore.get(name)?.value;
    if (token) await revokeTableAuthSession(body.tableId, token);
    cookieStore.delete(name);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
