import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "@/lib/password";
import { db } from "@/lib/db/client";
import { mapRestaurant, mapTable } from "@/lib/db/mappers";
import type { Restaurant, RestaurantTableInfo } from "@/types";
import { AppError } from "@/lib/errors";

export async function getRestaurantBySlug(slug: string): Promise<Restaurant | null> {
  const rows = await db().query(
    "SELECT * FROM restaurants WHERE slug = $1 AND is_active = true",
    [slug]
  );
  return rows[0] ? mapRestaurant(rows[0]) : null;
}

export async function getTableByToken(
  restaurantId: string,
  qrToken: string
): Promise<RestaurantTableInfo | null> {
  const rows = await db().query(
    "SELECT * FROM restaurant_tables WHERE restaurant_id = $1 AND qr_token = $2 AND is_active = true",
    [restaurantId, qrToken]
  );
  return rows[0] ? mapTable(rows[0]) : null;
}

export async function getTableById(tableId: string): Promise<RestaurantTableInfo | null> {
  const rows = await db().query("SELECT * FROM restaurant_tables WHERE id = $1", [tableId]);
  return rows[0] ? mapTable(rows[0]) : null;
}

/** Cria uma nova mesa (gera o token do QR code automaticamente). */
export async function createTable(
  restaurantId: string,
  label: string,
  capacity: number,
  login: string,
  password: string
): Promise<RestaurantTableInfo> {
  const id = `table_${randomUUID()}`;
  const qrToken = randomUUID();
  const duplicate = await db().query("SELECT id FROM restaurant_tables WHERE restaurant_id = $1 AND lower(table_login) = lower($2)", [restaurantId, login]);
  if (duplicate.length) throw new AppError("Este usuário já está sendo usado por outra mesa.", 409, "TABLE_LOGIN_TAKEN");
  const rows = await db().query(
    `INSERT INTO restaurant_tables (id, restaurant_id, label, qr_token, table_login, table_password_hash, capacity, is_active, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, true, $8) RETURNING *`,
    [id, restaurantId, label, qrToken, login, hashPassword(password), capacity, new Date().toISOString()]
  );
  if (!rows[0]) throw new Error("Falha ao criar a mesa.");
  return mapTable(rows[0]);
}

export async function updateTableCredentials(
  tableId: string,
  restaurantId: string,
  login: string,
  password?: string
): Promise<RestaurantTableInfo | null> {
  const duplicate = await db().query(
    "SELECT id FROM restaurant_tables WHERE restaurant_id = $1 AND lower(table_login) = lower($2) AND id <> $3",
    [restaurantId, login, tableId]
  );
  if (duplicate.length) throw new AppError("Este usuário já está sendo usado por outra mesa.", 409, "TABLE_LOGIN_TAKEN");
  const rows = await db().query(
    `UPDATE restaurant_tables
     SET table_login = $3, table_password_hash = COALESCE($4, table_password_hash)
     WHERE id = $1 AND restaurant_id = $2 AND is_active = true
     RETURNING *`,
    [tableId, restaurantId, login, password ? hashPassword(password) : null]
  );
  await db().query("DELETE FROM auth_sessions WHERE type = $1", [`table:${tableId}`]);
  return rows[0] ? mapTable(rows[0]) : null;
}

export async function verifyTableCredentials(
  restaurantId: string,
  qrToken: string,
  login: string,
  password: string
): Promise<RestaurantTableInfo | null> {
  const rows = await db().query<{ id: string; table_password_hash: string | null }>(
    `SELECT id, table_password_hash FROM restaurant_tables
     WHERE restaurant_id = $1 AND qr_token = $2 AND is_active = true AND lower(table_login) = lower($3)`,
    [restaurantId, qrToken, login]
  );
  const row = rows[0];
  if (!row?.table_password_hash) return null;
  if (!verifyPassword(password, row.table_password_hash)) return null;
  return getTableById(row.id);
}

/** Remove uma mesa (soft delete — preserva o histórico de pedidos já feitos nela). */
export async function deactivateTable(tableId: string, restaurantId: string): Promise<boolean> {
  const rows = await db().query(
    "UPDATE restaurant_tables SET is_active = false WHERE id = $1 AND restaurant_id = $2 RETURNING id",
    [tableId, restaurantId]
  );
  if (rows.length > 0) {
    await db().query("DELETE FROM auth_sessions WHERE type = $1", [`table:${tableId}`]);
  }
  return rows.length > 0;
}

/** Usado pela página inicial de demonstração do produto (lista os tenants ativos). */
export async function listActiveRestaurants(): Promise<Restaurant[]> {
  const rows = await db().query(
    "SELECT * FROM restaurants WHERE is_active = true ORDER BY name ASC"
  );
  return rows.map((r) => mapRestaurant(r));
}

/** Usado pela página inicial de demonstração do produto (lista as mesas de um restaurante). */
export async function listTablesForRestaurant(restaurantId: string): Promise<RestaurantTableInfo[]> {
  const rows = await db().query(
    "SELECT * FROM restaurant_tables WHERE restaurant_id = $1 AND is_active = true ORDER BY label ASC",
    [restaurantId]
  );
  return rows.map((r) => mapTable(r));
}

export async function getRestaurantById(id: string): Promise<Restaurant | null> {
  const rows = await db().query("SELECT * FROM restaurants WHERE id = $1", [id]);
  return rows[0] ? mapRestaurant(rows[0]) : null;
}

export async function updateRestaurantBrand(
  restaurantId: string,
  input: { logoUrl: string | null; heroImageUrl: string | null; heroAnnouncement: string | null }
): Promise<void> {
  await db().query(
    `UPDATE restaurants SET logo_url = $2, hero_image_url = $3, hero_announcement = $4 WHERE id = $1`,
    [restaurantId, input.logoUrl, input.heroImageUrl, input.heroAnnouncement]
  );
}

export async function getRestaurantSlugById(id: string): Promise<string | null> {
  const rows = await db().query<{ slug: string }>("SELECT slug FROM restaurants WHERE id = $1", [id]);
  return rows[0]?.slug ?? null;
}

/**
 * Garçom assume uma mesa manualmente (para fins de comissão): pedidos
 * criados nessa mesa a partir de agora herdam o waiter_id dele. Confere
 * que a mesa pertence ao restaurante do garçom antes de gravar.
 */
export async function assumeTable(
  tableId: string,
  restaurantId: string,
  waiterId: string
): Promise<RestaurantTableInfo | null> {
  const rows = await db().query(
    `UPDATE restaurant_tables SET assumed_by_waiter_id = $1
     WHERE id = $2 AND restaurant_id = $3
     RETURNING *`,
    [waiterId, tableId, restaurantId]
  );
  return rows[0] ? mapTable(rows[0]) : null;
}

/** Libera a mesa (novos pedidos deixam de ser atribuídos a um garçom). */
export async function releaseTable(
  tableId: string,
  restaurantId: string
): Promise<RestaurantTableInfo | null> {
  const rows = await db().query(
    `UPDATE restaurant_tables SET assumed_by_waiter_id = NULL
     WHERE id = $1 AND restaurant_id = $2
     RETURNING *`,
    [tableId, restaurantId]
  );
  return rows[0] ? mapTable(rows[0]) : null;
}
