const crypto = require("crypto");
const { makeSession, sessionCookie } = require("../../lib/admin-session");

function json(statusCode, payload, cookie) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (cookie) headers["Set-Cookie"] = cookie;
  return { statusCode: statusCode, headers: headers, body: JSON.stringify(payload) };
}

function sameSecret(left, right) {
  const a = crypto.createHash("sha256").update(left).digest();
  const b = crypto.createHash("sha256").update(right).digest();
  return crypto.timingSafeEqual(a, b);
}

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });

  var adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  var adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!adminEmail || !adminPassword || !process.env.ADMIN_SESSION_SECRET) {
    return json(503, { error: "Admin sign-in is not configured yet." });
  }

  var input;
  try { input = JSON.parse(event.body || "{}"); }
  catch (_) { return json(400, { error: "Please check the sign-in details and try again." }); }

  if (input.action === "logout") {
    return json(200, { ok: true }, sessionCookie("", 0));
  }

  var email = String(input.email || "").trim().toLowerCase();
  var password = String(input.password || "");
  if (email !== adminEmail || !sameSecret(password, adminPassword)) {
    return json(401, { error: "Sign-in failed. Check your email and password." });
  }

  try {
    return json(200, { ok: true }, sessionCookie(makeSession(adminEmail), 8 * 60 * 60));
  } catch (_) {
    return json(503, { error: "Admin sign-in is not configured yet." });
  }
};