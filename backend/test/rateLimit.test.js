import { describe, it, expect, vi, beforeAll } from "vitest";
import request from "supertest";

// Low limits for this file only. The app is imported after setting them, so it picks them up.
process.env.AUTH_RATE_LIMIT = "3";
process.env.RESET_EMAIL_RATE_LIMIT = "2";
vi.mock("../src/utils/sendEmail.js", () => ({ sendEmail: vi.fn().mockResolvedValue(undefined) }));

let app;
beforeAll(async () => {
  ({ default: app } = await import("../src/app.js"));
});

// Each "visitor" is a different address, as Render's proxy reports it in X-Forwarded-For.
const login = (ip) =>
  request(app).post("/api/auth/login").set("X-Forwarded-For", ip).send({ email: "ghost@example.com", password: "wrong-pass" });

describe("rate limiting on /api/auth", () => {
  it("blocks a visitor after too many attempts", async () => {
    for (let i = 0; i < 3; i++) expect((await login("203.0.113.10")).status).toBe(401);
    const blocked = await login("203.0.113.10");
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/Too many attempts/);
  });

  it("counts per visitor, so one blocked visitor does not block everyone", async () => {
    for (let i = 0; i < 4; i++) await login("203.0.113.20");
    expect((await login("203.0.113.21")).status).toBe(401);
  });

  it("limits reset emails per visitor", async () => {
    const ask = () =>
      request(app).post("/api/auth/forgot-password").set("X-Forwarded-For", "203.0.113.30").send({ email: "nobody@example.com" });
    expect((await ask()).status).toBe(200);
    expect((await ask()).status).toBe(200);
    expect((await ask()).status).toBe(429);
  });
});
