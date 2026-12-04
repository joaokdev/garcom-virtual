import { cookies } from "next/headers";
import { db } from "@/lib/db/client";
import { generateSessionToken, hashSessionToken } from "@/lib/password";

export function tableCookieName(tableId: string) {
  return `comanda-table-${tableId}`;
}

export async function createTableAuthSession(restaurantId: string, tableId: string) {
  const token = generateSessionToken();
  await db().query(
    `INSERT INTO auth_sessions (token_hash, restaurant_id, type, created_at, expires_at)
     VALUES ($1, $2, $3, now(), now() + interval '12 hours')`,
    [hashSessionToken(token), restaurantId, `table:${tableId}`]
  );
  return token;
}

export async function hasValidTableAuth(restaurantId: string, tableId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(tableCookieName(tableId))?.value;
  if (!token) return false;
  const rows = await db().query<{ expires_at: string }>(
    `SELECT expires_at FROM auth_sessions
     WHERE token_hash = $1 AND restaurant_id = $2 AND type = $3`,
    [hashSessionToken(token), restaurantId, `table:${tableId}`]
  );
  return Boolean(rows[0] && new Date(rows[0].expires_at) > new Date());
}

export async function revokeTableAuthSession(tableId: string, token: string) {
  await db().query(
    "DELETE FROM auth_sessions WHERE token_hash = $1 AND type = $2",
    [hashSessionToken(token), `table:${tableId}`]
  );
}
