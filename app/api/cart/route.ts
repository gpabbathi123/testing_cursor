import { addToCart, getCartCount, updateCartItem } from "@/lib/cart";
import { api, json, readJson } from "@/lib/http";
import { ensureOwnerKey, readOwnerKey } from "@/lib/session";

export const GET = api(async () => json({ count: getCartCount(await readOwnerKey()) }));

export const POST = api(async (req) => {
  const body = await readJson(req);
  const result = addToCart(await ensureOwnerKey(), {
    productId: Number(body.productId),
    size: String(body.size ?? ""),
    color: String(body.color ?? ""),
    qty: Number(body.qty ?? 1),
  });
  return result.ok ? json({ count: result.count }) : json({ error: result.error }, 400);
});

export const PATCH = api(async (req) => {
  const body = await readJson(req);
  const result = updateCartItem(await ensureOwnerKey(), Number(body.id), Number(body.qty));
  return result.ok ? json({ count: result.count }) : json({ error: result.error }, 400);
});
