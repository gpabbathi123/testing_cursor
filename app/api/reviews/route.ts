import { addReview } from "@/lib/orders";
import { api, json, readJson } from "@/lib/http";
import { getUser } from "@/lib/session";

export const POST = api(async (req) => {
  const user = await getUser();
  if (!user) return json({ error: "auth" }, 401);
  const body = await readJson(req);
  const ok = addReview({
    productId: Number(body.productId),
    author: user.name,
    rating: Number(body.rating),
    title: String(body.title ?? ""),
    body: String(body.body ?? ""),
  });
  return ok ? json({ ok: true }) : json({ error: "required" }, 400);
});
