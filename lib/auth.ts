import { createHash, randomBytes } from "crypto";
import { getDb } from "./db";
import { hashPassword, verifyPassword } from "./password";
import type { User, UserRole } from "./types";
import { cleanText, isEmail } from "./validators";

const fails = new Map<string, { n: number; at: number }>();

type UserRow = { id: number; email: string; name: string; role: UserRole; password_hash: string };

function publicUser(row: UserRow): User {
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export function authenticate(email: string, password: string): { ok: true; user: User } | { ok: false; error: "bad" | "limited" } {
  const key = email.trim().toLowerCase();
  const now = Date.now();
  const prior = fails.get(key);
  if (prior && now - prior.at < 10 * 60 * 1000 && prior.n >= 8) return { ok: false, error: "limited" };
  const row = getDb().prepare("SELECT id, email, name, role, password_hash FROM users WHERE email = ?").get(key) as UserRow | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) {
    const fresh = !prior || now - prior.at >= 10 * 60 * 1000;
    fails.set(key, { n: fresh ? 1 : prior.n + 1, at: fresh ? now : prior.at });
    return { ok: false, error: "bad" };
  }
  fails.delete(key);
  return { ok: true, user: publicUser(row) };
}

export function register(input: { name: string; email: string; password: string }): { ok: true; user: User } | { ok: false; error: "exists" | "short" | "format" } {
  const email = input.email.trim().toLowerCase();
  const name = cleanText(input.name, 80);
  if (!name || !isEmail(email)) return { ok: false, error: "format" };
  if (input.password.length < 8 || input.password.length > 72) return { ok: false, error: "short" };
  const database = getDb();
  const existing = database.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) return { ok: false, error: "exists" };
  const info = database
    .prepare("INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, 'customer', ?)")
    .run(email, name, hashPassword(input.password), new Date().toISOString());
  return { ok: true, user: { id: Number(info.lastInsertRowid), email, name, role: "customer" } };
}

export function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expires = Date.now() + 14 * 24 * 60 * 60 * 1000;
  getDb().prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(tokenHash, userId, expires);
  return token;
}

export function destroySession(token: string | undefined) {
  if (!token) return;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  getDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
}

export function userFromToken(token: string | undefined): User | null {
  if (!token) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = getDb()
    .prepare(
      `SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(tokenHash, Date.now()) as User | undefined;
  return row ?? null;
}
