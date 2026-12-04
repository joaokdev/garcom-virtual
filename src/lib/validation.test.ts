import { describe, expect, it } from "vitest";
import { createOrderSchema, feedbackSchema, operationalPinSchema } from "@/lib/validation";

describe("createOrderSchema", () => {
  const validOrder = {
    restaurantId: "restaurant-1",
    tableId: "table-1",
    items: [{ menuItemId: "item-1", quantity: 2, selectedChoices: [] }],
  };

  it("accepts a valid order and optional notes", () => {
    expect(createOrderSchema.safeParse({ ...validOrder, notes: "Sem gelo" }).success).toBe(true);
  });

  it("rejects empty orders, invalid quantities, and too many items", () => {
    expect(createOrderSchema.safeParse({ ...validOrder, items: [] }).success).toBe(false);
    expect(createOrderSchema.safeParse({ ...validOrder, items: [{ ...validOrder.items[0], quantity: 0 }] }).success).toBe(false);
    expect(createOrderSchema.safeParse({ ...validOrder, items: Array(51).fill(validOrder.items[0]) }).success).toBe(false);
  });
});

describe("feedbackSchema", () => {
  it("restricts ratings to whole numbers from one through five", () => {
    for (const rating of [1, 5]) {
      expect(feedbackSchema.safeParse({ restaurantId: "r1", rating }).success).toBe(true);
    }
    for (const rating of [0, 6, 3.5]) {
      expect(feedbackSchema.safeParse({ restaurantId: "r1", rating }).success).toBe(false);
    }
  });
});

describe("operationalPinSchema", () => {
  it("accepts exactly six numeric digits", () => {
    expect(operationalPinSchema.safeParse("482951").success).toBe(true);
    expect(operationalPinSchema.safeParse("1234").success).toBe(false);
    expect(operationalPinSchema.safeParse("1234567").success).toBe(false);
    expect(operationalPinSchema.safeParse("12a456").success).toBe(false);
  });
});
