import { cookies } from "next/headers";
import { api, json, readJson } from "@/lib/http";
import { cookieBase } from "@/lib/session";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const lang = String(body.lang ?? "");
  if (lang !== "en" && lang !== "hi" && lang !== "te") return json({ error: "format" }, 400);
  const jar = await cookies();
  jar.set("rb_lang", lang, { ...cookieBase, maxAge: 60 * 60 * 24 * 365 });
  return json({ ok: true });
});
