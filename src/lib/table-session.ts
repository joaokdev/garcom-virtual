/**
 * Gerenciamento de sessão de cliente por mesa.
 *
 * Problema que resolve: sem isso, o localStorage de carrinho e o deviceId
 * persistem entre clientes diferentes na mesma mesa/tablet. Cliente A pede
 * algo, sai. Cliente B senta, abre o QR Code — e vê o carrinho e histórico
 * do Cliente A.
 *
 * Cada mesa autentica com credenciais próprias. O carrinho e o deviceId ficam
 * vinculados à sessão autorizada daquela mesa.
 */

export interface TableSession {
  sessionId: string;    // UUID único — chave do carrinho e deviceId dos pedidos
  tableId: string;
  restaurantId: string;
  startedAt: string;    // ISO 8601
}

function storageKey(restaurantId: string, tableId: string): string {
  return `comanda:table-auth-session:v2:${restaurantId}:${tableId}`;
}

export function getTableSession(
  restaurantId: string,
  tableId: string
): TableSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(restaurantId, tableId));
    if (!raw) return null;
    return JSON.parse(raw) as TableSession;
  } catch {
    return null;
  }
}

export function createTableSession(
  restaurantId: string,
  tableId: string
): TableSession {
  const session: TableSession = {
    sessionId: crypto.randomUUID(),
    tableId,
    restaurantId,
    startedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(storageKey(restaurantId, tableId), JSON.stringify(session));
  }

  return session;
}

export function clearTableSession(restaurantId: string, tableId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(storageKey(restaurantId, tableId));
}
