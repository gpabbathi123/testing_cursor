import { toggleWishlist } from "@/lib/cart";
import { api, json, readJson } from "@/lib/http";
import { ensureOwnerKey } from "@/lib/session";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const result = toggleWishlist(await ensureOwnerKey(), Number(body.productId));
  return result.ok ? json({ wished: result.wished }) : json({ error: result.error }, 400);
});
