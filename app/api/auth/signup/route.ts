import { cookies } from "next/headers";
import { createSession, register } from "@/lib/auth";
import { mergeOwner } from "@/lib/cart";
import { api, json, readJson } from "@/lib/http";
import { cookieBase } from "@/lib/session";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const result = register({
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    password: String(body.password ?? ""),
  });
  if (!result.ok) return json({ error: result.error }, 400);
  const token = createSession(result.user.id);
  const jar = await cookies();
  const guest = jar.get("rb_guest")?.value;
  if (guest) mergeOwner(`guest:${guest}`, `user:${result.user.id}`);
  jar.set("rb_session", token, { ...cookieBase, maxAge: 60 * 60 * 24 * 14 });
  return json({ ok: true });
});
