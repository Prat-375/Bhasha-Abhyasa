// Runs before every test file: start a throwaway MongoDB in memory and connect to it.
// Tests never see MONGO_URI, so they cannot reach Atlas by accident.
import { beforeAll, afterAll, afterEach } from "vitest";

// High limits for the normal tests; rateLimit.test.js sets its own low ones.
process.env.AUTH_RATE_LIMIT ??= "1000";
process.env.RESET_EMAIL_RATE_LIMIT ??= "1000";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongo;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-not-used-anywhere-else";
  delete process.env.MONGO_URI;
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri("bhasha_test"));
});

afterEach(async () => {
  // Each test starts with empty collections (skipped if a test disconnected on purpose).
  if (mongoose.connection.readyState !== 1) return;
  const collections = await mongoose.connection.db.collections();
  for (const c of collections) await c.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
