import request from "supertest";
import app from "../src/app";
describe("API request validation and access control", () => {
  it("rejects invalid registration input before touching persistence", async () => {
    const response = await request(app).post("/api/v1/auth/register").send({ name: "A", email: "not-an-email", password: "short" });
    expect(response.status).toBe(400); expect(response.body.success).toBe(false); expect(response.body.error.code).toBe("BAD_REQUEST");
  });
  it("rejects an inverted product price range", async () => {
    const response = await request(app).get("/api/v1/products?minPrice=500&maxPrice=100");
    expect(response.status).toBe(400); expect(response.body.error.code).toBe("BAD_REQUEST");
  });
  it("rejects an out-of-range discount filter", async () => {
    const response = await request(app).get("/api/v1/products?minDiscount=101");
    expect(response.status).toBe(400); expect(response.body.error.code).toBe("BAD_REQUEST");
  });
  it("requires authentication for cart access", async () => {
    const response = await request(app).get("/api/v1/cart");
    expect(response.status).toBe(401); expect(response.body.error.code).toBe("UNAUTHORIZED");
  });
  it("protects admin routes before any admin query runs", async () => {
    const response = await request(app).get("/api/v1/admin/dashboard");
    expect(response.status).toBe(401); expect(response.body.error.code).toBe("UNAUTHORIZED");
  });
});
