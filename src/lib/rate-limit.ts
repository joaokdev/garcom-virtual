import { db } from "@/lib/db/client";
import { AppError } from "@/lib/errors";

/**
 * Limitação de taxa por janela fixa, guardada no banco (funciona
 * corretamente mesmo com várias instâncias do servidor rodando).
 * Lança AppError 429 quando o limite é excedido.
 */
export async function enforceRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<void> {
  const rows = await db().query<{ count: number }>(
    `INSERT INTO rate_limits (bucket_key, count, window_start)
     VALUES ($1, 1, now())
     ON CONFLICT (bucket_key) DO UPDATE SET
       count = CASE
         WHEN rate_limits.window_start <= now() - make_interval(secs => $3::int) THEN 1
         ELSE LEAST(rate_limits.count + 1, $2::int + 1)
       END,
       window_start = CASE
         WHEN rate_limits.window_start <= now() - make_interval(secs => $3::int) THEN now()
         ELSE rate_limits.window_start
       END
     RETURNING count`,
    [bucketKey, limit, windowSeconds]
  );

  if ((rows[0]?.count ?? limit + 1) > limit) {
    throw new AppError(
      "Muitas solicitações em pouco tempo. Aguarde um instante e tente novamente.",
      429,
      "RATE_LIMITED"
    );
  }

  await db().query("UPDATE rate_limits SET count = count + 1 WHERE bucket_key = $1", [bucketKey]);
}
