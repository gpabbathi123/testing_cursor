import { api, json, readJson } from "@/lib/http";
import { subscribeNewsletter } from "@/lib/orders";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const ok = subscribeNewsletter(String(body.email ?? ""));
  return ok ? json({ ok: true }) : json({ error: "format" }, 400);
});
