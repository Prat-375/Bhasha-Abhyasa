import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { signup } from "./helpers/users.js";

const lesson = { level: "A1", sectionType: "vocabulary", sectionIndex: 0, sectionId: "familie" };

describe("POST /api/progress/lesson", () => {
  it("saves progress and marks a score of 70 or more as completed", async () => {
    const { token } = await signup();
    const res = await request(app)
      .post("/api/progress/lesson")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...lesson, score: 80 });

    expect(res.status).toBe(200);
    expect(res.body.lesson.completed).toBe(true);
    expect(res.body.lesson.attempts).toBe(1);
  });

  it("keeps the best score and counts attempts", async () => {
    const { token } = await signup();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app).post("/api/progress/lesson").set(auth).send({ ...lesson, score: 90 });
    const res = await request(app).post("/api/progress/lesson").set(auth).send({ ...lesson, score: 40 });

    expect(res.body.lesson.bestScore).toBe(90);
    expect(res.body.lesson.attempts).toBe(2);
    expect(res.body.lesson.completed).toBe(true);
  });

  it("refuses to save without a login", async () => {
    const res = await request(app).post("/api/progress/lesson").send({ ...lesson, score: 80 });
    expect(res.status).toBe(401);
  });
});

describe("GET /api/progress/lesson/:userId", () => {
  it("returns my own progress", async () => {
    const { token, user } = await signup();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app).post("/api/progress/lesson").set(auth).send({ ...lesson, score: 80 });

    const res = await request(app).get(`/api/progress/lesson/${user._id}`).set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it("refuses to show another user's progress", async () => {
    const alice = await signup();
    const bob = await signup();
    const res = await request(app)
      .get(`/api/progress/lesson/${alice.user._id}`)
      .set("Authorization", `Bearer ${bob.token}`);
    expect(res.status).toBe(403);
  });
});
