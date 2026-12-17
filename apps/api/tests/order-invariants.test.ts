import { checkoutSchema, addCartItemSchema } from "@supernova/shared";
describe("commerce input contracts", () => {
  it("rejects checkout requests without an address id", () => { expect(checkoutSchema.safeParse({ paymentMethod: "COD" }).success).toBe(false); });
  it("limits item quantities to a reasonable maximum", () => { expect(addCartItemSchema.safeParse({ productId: "clh1234567890123456789012", quantity: 99 }).success).toBe(false); });
  it("accepts only supported payment methods", () => { expect(checkoutSchema.safeParse({ addressId: "clh1234567890123456789012", paymentMethod: "BITCOIN" }).success).toBe(false); });
});
