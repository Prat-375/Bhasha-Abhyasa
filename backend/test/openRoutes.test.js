import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { signup } from "./helpers/users.js";

// Routes that must not exist: anything that lists users or writes content without a login.
describe("no unauthenticated access to user data or content writes", () => {
  it("does not list users", async () => {
    await signup();
    const res = await request(app).get("/api/users");
    expect(res.status).toBe(404);
    expect(JSON.stringify(res.body)).not.toMatch(/password|@example\.com/);
  });

  it("does not create users outside signup", async () => {
    const res = await request(app).post("/api/users").send({ name: "x", email: "x@example.com" });
    expect(res.status).toBe(404);
  });

  it("does not let anyone add themes or practice questions", async () => {
    const theme = await request(app).post("/api/themes").send({ name: "x" });
    const question = await request(app).post("/api/practice-questions").send({ question: "x" });
    expect(theme.status).toBe(404);
    expect(question.status).toBe(404);
  });
});
