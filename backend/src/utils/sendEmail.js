// backend/src/utils/sendEmail.js
// Sends one email through Brevo's HTTPS API (port 443).
// Render's free plan blocks SMTP ports, so nodemailer + Gmail cannot work there (incident #13).

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 10_000;

export const sendEmail = async ({ to, subject, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) {
    throw new Error("Email is not configured (BREVO_API_KEY or MAIL_FROM missing)");
  }

  const res = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Bhasha Abhyāsa", email: from },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
    // Give up after 10 s instead of hanging the request forever.
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!res.ok) {
    // Log Brevo's status and error text, never the key or the recipient.
    const detail = await res.text().catch(() => "");
    throw new Error(`Brevo responded ${res.status}: ${detail.slice(0, 200)}`);
  }
};