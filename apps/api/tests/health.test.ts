import request from "supertest";
import app from "../src/app";
describe("health endpoints", () => {
  it("returns a liveness response without needing the database", async () => {
    const response = await request(app).get("/health");
    expect(response.status).toBe(200); expect(response.body).toMatchObject({ status: "ok", service: "supernova-api" });
  });
  it("returns a not-found response for unknown routes", async () => {
    const response = await request(app).get("/missing-route");
    expect(response.status).toBe(404); expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
