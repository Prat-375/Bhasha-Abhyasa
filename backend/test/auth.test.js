import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { signup } from "./helpers/users.js";

describe("POST /api/auth/signup", () => {
  it("creates a user and returns a token, never the password", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Anna", email: "Anna@Example.com", password: "secret123" });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe("anna@example.com");
    expect(res.body.user.currentLevel).toBe("A1");
    expect(JSON.stringify(res.body)).not.toContain("secret123");
    expect(res.body.user.password).toBeUndefined();
  });

  it("rejects a second signup with the same email (any case)", async () => {
    await signup({ email: "dup@example.com" });
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Dup", email: "DUP@example.com", password: "secret123" });
    expect(res.status).toBe(409);
  });

  it("rejects passwords shorter than 6 characters", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Short", email: "short@example.com", password: "12345" });
    expect(res.status).toBe(400);
  });

  it("rejects missing fields", async () => {
    const res = await request(app).post("/api/auth/signup").send({ email: "x@example.com" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  it("logs in with the right password", async () => {
    const { user, password } = await signup();
    const res = await request(app).post("/api/auth/login").send({ email: user.email, password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it("gives the same 401 for a wrong password and an unknown email", async () => {
    const { user } = await signup();
    const wrong = await request(app).post("/api/auth/login").send({ email: user.email, password: "nope-nope" });
    const unknown = await request(app).post("/api/auth/login").send({ email: "ghost@example.com", password: "nope-nope" });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    // Same message, so an attacker cannot tell which emails are registered.
    expect(wrong.body.message).toBe(unknown.body.message);
  });
});

describe("GET /api/auth/me", () => {
  it("returns the user for a valid token", async () => {
    const { token, user } = await signup();
    const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
  });

  it("refuses requests without a token or with a forged one", async () => {
    const none = await request(app).get("/api/auth/me");
    const forged = await request(app).get("/api/auth/me").set("Authorization", "Bearer not.a.real.token");
    expect(none.status).toBe(401);
    expect(forged.status).toBe(401);
  });
});
