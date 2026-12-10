const crypto = require("crypto");

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  if (secret.length < 32) throw new Error("Admin session signing secret is not configured.");
  return secret;
}

function sign(payload) {
  return crypto.createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function makeSession(email) {
  const payload = Buffer.from(JSON.stringify({
    email: email,
    expiresAt: Date.now() + 8 * 60 * 60 * 1000
  })).toString("base64url");
  return payload + "." + sign(payload);
}

function equalSignatures(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function readSession(event) {
  const headers = event.headers || {};
  const headerName = Object.keys(headers).find(function (key) { return key.toLowerCase() === "cookie"; });
  const cookieHeader = headerName ? headers[headerName] : "";
  const match = String(cookieHeader || "").match(/(?:^|;\s*)solvera_admin=([^;]+)/);
  if (!match) return null;

  const parts = match[1].split(".");
  if (parts.length !== 2) return null;
  let expected;
  try { expected = sign(parts[0]); } catch (_) { return null; }
  if (!equalSignatures(parts[1], expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    const allowedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    if (!allowedEmail || String(payload.email || "").toLowerCase() !== allowedEmail) return null;
    if (!Number.isFinite(payload.expiresAt) || payload.expiresAt <= Date.now()) return null;
    return payload;
  } catch (_) {
    return null;
  }
}

function sessionCookie(token, maxAge) {
  return "solvera_admin=" + token + "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=" + maxAge;
}

module.exports = { makeSession, readSession, sessionCookie };