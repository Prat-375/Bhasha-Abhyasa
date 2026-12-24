import { rateLimit, ipKeyGenerator } from "express-rate-limit";

// Limits can be changed per environment (tests use high limits); defaults are for production.
const fromEnv = (name, fallback) => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

// On Render the number of proxies in front of the app is not fixed, so req.ip is not reliable there.
// Render's edge (Cloudflare) puts the visitor's address in True-Client-IP and overwrites any value a
// visitor sends. Set CLIENT_IP_HEADER=true-client-ip on Render only: elsewhere (Docker, a VM) nothing
// overwrites that header, and trusting it would let visitors choose their own address.
const clientIpHeader = process.env.CLIENT_IP_HEADER?.toLowerCase();

const visitorKey = (req) => {
  const fromHeader = clientIpHeader ? req.headers[clientIpHeader] : undefined;
  const ip = typeof fromHeader === "string" && fromHeader.trim() ? fromHeader.split(",")[0].trim() : req.ip;
  return ipKeyGenerator(ip); // IPv6 addresses are grouped by /56, so one visitor cannot rotate addresses
};

const common = {
  keyGenerator: visitorKey,
  standardHeaders: "draft-8", // tells clients how many tries are left
  legacyHeaders: false,
};

// Login, signup, reset code checks: 20 tries per visitor in 15 minutes. Slows down password guessing.
export const authLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: fromEnv("AUTH_RATE_LIMIT", 20),
  message: { message: "Too many attempts. Please wait 15 minutes and try again." },
});

// Reset emails: 5 per visitor per hour, so nobody can use up the daily email quota (follow-up to incident #19).
export const resetEmailLimiter = rateLimit({
  ...common,
  windowMs: 60 * 60 * 1000,
  limit: fromEnv("RESET_EMAIL_RATE_LIMIT", 5),
  message: { message: "Too many reset emails requested. Please try again in an hour." },
});
