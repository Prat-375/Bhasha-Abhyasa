import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Vocab from "../src/models/Vocab.js";

beforeEach(async () => {
  await Vocab.create({
    level: "A1",
    topics: [{ topic: "Familie", icon: "", words: [{ de: "die Mutter", en: "mother" }] }],
  });
});

describe("GET /api/vocab/:level", () => {
  it("returns the topics of a level", async () => {
    const res = await request(app).get("/api/vocab/A1");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].topic).toBe("Familie");
    expect(res.body[0].words[0].de).toBe("die Mutter");
  });

  it("accepts the level in lower case", async () => {
    const res = await request(app).get("/api/vocab/a1");
    expect(res.status).toBe(200);
  });

  it("answers 404 for a level without content", async () => {
    const res = await request(app).get("/api/vocab/C1");
    expect(res.status).toBe(404);
  });
});
