import "server-only";
import { cookies } from "next/headers";
import { userFromToken } from "./auth";
import { getCartCount } from "./cart";

export const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.RB_COOKIE_SECURE === "1",
};

export async function getUser() {
  const jar = await cookies();
  return userFromToken(jar.get("rb_session")?.value);
}

export async function readOwnerKey() {
  const user = await getUser();
  if (user) return `user:${user.id}`;
  const guest = (await cookies()).get("rb_guest")?.value;
  return guest ? `guest:${guest}` : null;
}

export async function ensureOwnerKey() {
  const user = await getUser();
  if (user) return `user:${user.id}`;
  const jar = await cookies();
  let guest = jar.get("rb_guest")?.value;
  if (!guest || !/^[a-zA-Z0-9-]{16,80}$/.test(guest)) {
    guest = crypto.randomUUID();
    jar.set("rb_guest", guest, { ...cookieBase, maxAge: 60 * 60 * 24 * 90 });
  }
  return `guest:${guest}`;
}

export async function headerState() {
  const user = await getUser();
  const key = user ? `user:${user.id}` : (await cookies()).get("rb_guest")?.value ? `guest:${(await cookies()).get("rb_guest")?.value}` : null;
  return { user, count: getCartCount(key) };
}
