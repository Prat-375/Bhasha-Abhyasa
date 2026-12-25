import { describe, it, expect } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";

describe("GET /api/health", () => {
  it("answers 200 and db up while the database is connected", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(418);
    expect(res.body).toEqual({ status: "ok", db: "up" });
  });

  it("answers 503 and db down when the database is gone", async () => {
    await mongoose.disconnect();
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "error", db: "down" });
  });
});
