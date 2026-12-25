import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";

// The allow-list is read when the app starts, so set it before importing the app.
process.env.CLIENT_URL = "http://localhost:5173";

let app;
beforeAll(async () => {
  ({ default: app } = await import("../src/app.js"));
});

describe("CORS", () => {
  it("allows a configured origin", async () => {
    const res = await request(app).get("/api/health").set("Origin", "http://localhost:5173");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("refuses an unknown origin quietly: no CORS header, no server error", async () => {
    const res = await request(app).get("/api/health").set("Origin", "https://preview-of-something.vercel.app");
    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
