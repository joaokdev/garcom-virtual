import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword, hashSessionToken } from "@/lib/password";

describe("password and session token helpers", () => {
  it("stores passwords as salted hashes and verifies only the matching password", () => {
    const first = hashPassword("a-long-demo-password");
    const second = hashPassword("a-long-demo-password");

    expect(first).not.toBe("a-long-demo-password");
    expect(first).not.toBe(second);
    expect(verifyPassword("a-long-demo-password", first)).toBe(true);
    expect(verifyPassword("wrong-password", first)).toBe(false);
    expect(verifyPassword("a-long-demo-password", "invalid-hash")).toBe(false);
  });

  it("returns a deterministic digest for a session token", () => {
    expect(hashSessionToken("session-token")).toBe(hashSessionToken("session-token"));
    expect(hashSessionToken("session-token")).not.toBe("session-token");
  });
});
