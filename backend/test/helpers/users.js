// Small helpers shared by the API tests.
import request from "supertest";
import app from "../../src/app.js";

let counter = 0;

// Signs up a fresh user and returns { token, user, password }.
export const signup = async (overrides = {}) => {
  counter += 1;
  const body = {
    name: "Test User",
    email: `user${counter}-${Date.now()}@example.com`,
    password: "correct-horse-1",
    ...overrides,
  };
  const res = await request(app).post("/api/auth/signup").send(body);
  if (res.status !== 201) throw new Error(`signup failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: res.body.token, user: res.body.user, password: body.password };
};
