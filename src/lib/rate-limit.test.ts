import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.fn();
vi.mock("@/lib/db/client", () => ({ db: () => ({ query }) }));

import { enforceRateLimit } from "@/lib/rate-limit";

describe("enforceRateLimit", () => {
  beforeEach(() => query.mockReset());

  it("performs one atomic database upsert for each request", async () => {
    query.mockResolvedValue([{ count: 3 }]);

    await expect(enforceRateLimit("order:device", 20, 60)).resolves.toBeUndefined();

    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0] ?? [];
    expect(sql).toContain("ON CONFLICT (bucket_key) DO UPDATE");
    expect(params).toEqual(["order:device", 20, 60]);
  });

  it("rejects requests over the configured limit", async () => {
    query.mockResolvedValue([{ count: 6 }]);

    await expect(enforceRateLimit("login:ip", 5, 300)).rejects.toMatchObject({
      statusCode: 429,
      code: "RATE_LIMITED",
    });
  });
});
