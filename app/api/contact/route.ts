import { api, json, readJson } from "@/lib/http";
import { saveMessage } from "@/lib/orders";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const ok = saveMessage({
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    topic: String(body.topic ?? ""),
    body: String(body.body ?? ""),
  });
  return ok ? json({ ok: true }) : json({ error: "required" }, 400);
});
