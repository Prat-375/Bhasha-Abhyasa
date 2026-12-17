import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { sendEmail } from "../src/utils/sendEmail.js";
import { signup } from "./helpers/users.js";

// Never send real email from tests: replace the sender with a fake that records calls.
vi.mock("../src/utils/sendEmail.js", () => ({ sendEmail: vi.fn() }));

// Pulls the 6-digit code out of the last email the fake "sent".
const lastCode = () => {
  const html = sendEmail.mock.calls.at(-1)[0].html;
  return html.match(/>(\d{6})</)[1];
};

beforeEach(() => {
  sendEmail.mockReset();
  sendEmail.mockResolvedValue(undefined);
});

describe("POST /api/auth/forgot-password", () => {
  it("sends a code to a registered email", async () => {
    const { user } = await signup();
    const res = await request(app).post("/api/auth/forgot-password").send({ email: user.email });
    expect(res.status).toBe(200);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(lastCode()).toMatch(/^\d{6}$/);
  });

  it("answers the same for an unknown email, without sending anything", async () => {
    const res = await request(app).post("/api/auth/forgot-password").send({ email: "nobody@example.com" });
    expect(res.status).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("answers 503 instead of hanging when the email service fails", async () => {
    const { user } = await signup();
    sendEmail.mockRejectedValueOnce(new Error("Brevo responded 500"));
    const res = await request(app).post("/api/auth/forgot-password").send({ email: user.email });
    expect(res.status).toBe(503);
  });
});

describe("POST /api/auth/verify-otp (incident #19)", () => {
  it("deletes the code after 5 wrong guesses, so even the right code stops working", async () => {
    const { user } = await signup();
    await request(app).post("/api/auth/forgot-password").send({ email: user.email });
    const code = lastCode();
    const wrong = code === "000000" ? "111111" : "000000";

    for (let i = 1; i <= 4; i++) {
      const res = await request(app).post("/api/auth/verify-otp").send({ email: user.email, code: wrong });
      expect(res.status).toBe(400);
    }
    const fifth = await request(app).post("/api/auth/verify-otp").send({ email: user.email, code: wrong });
    expect(fifth.status).toBe(429);

    const right = await request(app).post("/api/auth/verify-otp").send({ email: user.email, code });
    expect(right.status).toBe(400);
    expect(right.body.message).toMatch(/No code found/);
  });

  it("lets the full reset work end to end", async () => {
    const { user } = await signup();
    await request(app).post("/api/auth/forgot-password").send({ email: user.email });

    const verify = await request(app).post("/api/auth/verify-otp").send({ email: user.email, code: lastCode() });
    expect(verify.status).toBe(200);

    const reset = await request(app)
      .post("/api/auth/reset-password")
      .send({ email: user.email, resetToken: verify.body.resetToken, password: "brand-new-pass" });
    expect(reset.status).toBe(200);

    const login = await request(app).post("/api/auth/login").send({ email: user.email, password: "brand-new-pass" });
    expect(login.status).toBe(200);
  });

  it("still reports success when only the confirmation email fails", async () => {
    const { user } = await signup();
    await request(app).post("/api/auth/forgot-password").send({ email: user.email });
    const verify = await request(app).post("/api/auth/verify-otp").send({ email: user.email, code: lastCode() });

    sendEmail.mockRejectedValueOnce(new Error("Brevo responded 500"));
    const reset = await request(app)
      .post("/api/auth/reset-password")
      .send({ email: user.email, resetToken: verify.body.resetToken, password: "brand-new-pass" });
    expect(reset.status).toBe(200);
  });
});
