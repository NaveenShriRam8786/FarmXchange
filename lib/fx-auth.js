import { db, auth } from "hatchable";
import crypto from "node:crypto";

export async function hashFx(value) {
  const bytes = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2,"0")).join("");
}

export function readFxToken(req) {
  const raw = String(req.headers?.cookie || "");
  const pair = raw.split(";").map(x => x.trim()).find(x => x.startsWith("fx_session="));
  return pair ? decodeURIComponent(pair.slice("fx_session=".length)) : "";
}

export async function getFxUser(req) {
  const token = readFxToken(req);
  if (!token) {
    const identity = await auth.getUser(req);
    if (!identity) return null;
    const id = 'email:'+identity.id;
    await db.query("INSERT INTO fx_app_users(id,email) VALUES($1,$2) ON CONFLICT(id) DO NOTHING",[id,identity.email]);
    return (await db.query("SELECT * FROM fx_app_users WHERE id=$1",[id])).rows[0];
  }
  const tokenHash = await hashFx(token);
  const q = await db.query(
    "SELECT u.id,u.email,u.phone,u.name,u.role,u.city,u.district,u.state,u.pincode,u.village,u.phone_verified,u.details FROM fx_sessions s JOIN fx_app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()",
    [tokenHash]
  );
  return q.rows[0] || null;
}

export function setFxCookie(res, token, maxAge) {
  res.setHeader("Set-Cookie", "fx_session=" + encodeURIComponent(token) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge);
}