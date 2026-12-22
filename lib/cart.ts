import { getDb, getProductById } from "./db";
import type { CartLine } from "./types";

export function cartId(ownerKey: string) {
  const database = getDb();
  const existing = database.prepare("SELECT id FROM carts WHERE owner_key = ?").get(ownerKey) as { id: number } | undefined;
  if (existing) return existing.id;
  return Number(database.prepare("INSERT INTO carts (owner_key) VALUES (?)").run(ownerKey).lastInsertRowid);
}

export function getCartCount(ownerKey: string | null) {
  if (!ownerKey) return 0;
  const row = getDb()
    .prepare(`SELECT COALESCE(SUM(ci.qty), 0) AS n FROM cart_items ci JOIN carts c ON c.id = ci.cart_id WHERE c.owner_key = ?`)
    .get(ownerKey) as { n: number };
  return row.n;
}

export function getCartLines(ownerKey: string): CartLine[] {
  const rows = getDb()
    .prepare(
      `SELECT ci.id, ci.qty, ci.size, ci.color, p.id AS product_id, p.slug, p.name_en, p.name_hi, p.name_te, p.image, p.price_paise, p.stock
       FROM cart_items ci JOIN carts c ON c.id = ci.cart_id JOIN products p ON p.id = ci.product_id
       WHERE c.owner_key = ? ORDER BY ci.id`,
    )
    .all(ownerKey) as {
    id: number;
    qty: number;
    size: string;
    color: string;
    product_id: number;
    slug: string;
    name_en: string;
    name_hi: string;
    name_te: string;
    image: string;
    price_paise: number;
    stock: number;
  }[];
  return rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    slug: row.slug,
    name: { en: row.name_en, hi: row.name_hi, te: row.name_te },
    image: row.image,
    size: row.size,
    color: row.color,
    qty: row.qty,
    pricePaise: row.price_paise,
    stock: row.stock,
  }));
}

export function addToCart(ownerKey: string, input: { productId: number; size: string; color: string; qty: number }) {
  const product = getProductById(input.productId);
  const qty = Math.floor(input.qty);
  if (!product || !product.active) return { ok: false as const, error: "stock" };
  if (!product.sizes.includes(input.size)) return { ok: false as const, error: "required" };
  if (!product.colors.some((color) => color.name.en === input.color)) return { ok: false as const, error: "required" };
  if (qty < 1 || qty > 5) return { ok: false as const, error: "format" };
  const id = cartId(ownerKey);
  const database = getDb();
  const existing = database
    .prepare("SELECT qty FROM cart_items WHERE cart_id = ? AND product_id = ? AND size = ? AND color = ?")
    .get(id, product.id, input.size, input.color) as { qty: number } | undefined;
  if ((existing?.qty ?? 0) + qty > product.stock) return { ok: false as const, error: "stock" };
  database
    .prepare(
      `INSERT INTO cart_items (cart_id, product_id, size, color, qty) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(cart_id, product_id, size, color) DO UPDATE SET qty = qty + excluded.qty`,
    )
    .run(id, product.id, input.size, input.color, qty);
  return { ok: true as const, count: getCartCount(ownerKey) };
}

export function updateCartItem(ownerKey: string, itemId: number, qty: number) {
  const database = getDb();
  const row = database
    .prepare(
      `SELECT ci.id, ci.product_id, p.stock FROM cart_items ci JOIN carts c ON c.id = ci.cart_id JOIN products p ON p.id = ci.product_id
       WHERE ci.id = ? AND c.owner_key = ?`,
    )
    .get(itemId, ownerKey) as { id: number; stock: number } | undefined;
  if (!row) return { ok: false as const, error: "cart" };
  const next = Math.floor(qty);
  if (next <= 0) {
    database.prepare("DELETE FROM cart_items WHERE id = ?").run(row.id);
  } else if (next > 5 || next > row.stock) {
    return { ok: false as const, error: "stock" };
  } else {
    database.prepare("UPDATE cart_items SET qty = ? WHERE id = ?").run(next, row.id);
  }
  return { ok: true as const, count: getCartCount(ownerKey) };
}

export function wishlistIds(ownerKey: string) {
  return (getDb().prepare("SELECT product_id FROM wishlists WHERE owner_key = ?").all(ownerKey) as { product_id: number }[]).map(
    (row) => row.product_id,
  );
}

export function toggleWishlist(ownerKey: string, productId: number) {
  const product = getProductById(productId);
  if (!product) return { ok: false as const, error: "stock" };
  const database = getDb();
  const existing = database.prepare("SELECT 1 AS n FROM wishlists WHERE owner_key = ? AND product_id = ?").get(ownerKey, productId);
  if (existing) {
    database.prepare("DELETE FROM wishlists WHERE owner_key = ? AND product_id = ?").run(ownerKey, productId);
    return { ok: true as const, wished: false };
  }
  database.prepare("INSERT INTO wishlists (owner_key, product_id) VALUES (?, ?)").run(ownerKey, productId);
  return { ok: true as const, wished: true };
}

export function mergeOwner(fromKey: string, toKey: string) {
  if (!fromKey || fromKey === toKey) return;
  const database = getDb();
  const from = database.prepare("SELECT id FROM carts WHERE owner_key = ?").get(fromKey) as { id: number } | undefined;
  if (from) {
    const to = cartId(toKey);
    const items = database.prepare("SELECT product_id, size, color, qty FROM cart_items WHERE cart_id = ?").all(from.id) as {
      product_id: number;
      size: string;
      color: string;
      qty: number;
    }[];
    const upsert = database.prepare(
      `INSERT INTO cart_items (cart_id, product_id, size, color, qty) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(cart_id, product_id, size, color) DO UPDATE SET qty = MIN(5, qty + excluded.qty)`,
    );
    for (const item of items) upsert.run(to, item.product_id, item.size, item.color, item.qty);
    database.prepare("DELETE FROM carts WHERE id = ?").run(from.id);
  }
  const wishes = database.prepare("SELECT product_id FROM wishlists WHERE owner_key = ?").all(fromKey) as { product_id: number }[];
  const insertWish = database.prepare("INSERT OR IGNORE INTO wishlists (owner_key, product_id) VALUES (?, ?)");
  for (const wish of wishes) insertWish.run(toKey, wish.product_id);
  database.prepare("DELETE FROM wishlists WHERE owner_key = ?").run(fromKey);
}
