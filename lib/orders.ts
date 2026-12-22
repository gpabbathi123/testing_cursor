import { getCartLines } from "./cart";
import { getDb } from "./db";
import { splitGst } from "./gst";
import { checkPincode } from "./pincode";
import { applyPromo } from "./promo";
import type { OrderStatus, PaymentMethod } from "./types";
import { cleanText, isEmail, isPhone } from "./validators";

const METHODS = new Set<PaymentMethod>(["upi", "card", "netbanking", "cod"]);
const STATUSES = new Set<OrderStatus>(["placed", "confirmed", "packed", "shipped", "out", "delivered", "cancelled"]);

export class OrderError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

export type CheckoutInput = {
  ownerKey: string;
  userId: number | null;
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  promoCode?: string;
};

export function createOrder(input: CheckoutInput) {
  const lines = getCartLines(input.ownerKey);
  if (!lines.length) throw new OrderError("cart");
  const name = cleanText(input.name, 80);
  const email = cleanText(input.email, 120).toLowerCase();
  const phone = cleanText(input.phone, 10);
  const address = cleanText(input.address, 240);
  const city = cleanText(input.city, 60);
  const state = cleanText(input.state, 60);
  if (!name || !address || !city || !state || !isEmail(email) || !isPhone(phone)) throw new OrderError("required");
  if (!METHODS.has(input.paymentMethod as PaymentMethod)) throw new OrderError("format");
  const pin = checkPincode(input.pincode);
  if (!pin.ok) throw new OrderError(pin.error === "format" ? "format" : "unserviceable");
  if (input.paymentMethod === "cod" && !pin.cod) throw new OrderError("pin");
  const subtotal = lines.reduce((sum, line) => sum + line.pricePaise * line.qty, 0);
  const promo = applyPromo(subtotal, input.promoCode);
  if (input.promoCode?.trim() && !promo.ok) throw new OrderError(promo.error === "minimum" ? "minimum" : "invalid");
  const discount = promo.ok ? promo.discountPaise : 0;
  const total = subtotal - discount;
  const gst = splitGst(total);
  const database = getDb();
  database.exec("BEGIN");
  try {
    for (const line of lines) {
      const info = database.prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?").run(line.qty, line.productId, line.qty);
      if (info.changes !== 1) throw new OrderError("stock");
    }
    const pending = `pending-${Date.now()}-${lines[0].id}`;
    const info = database
      .prepare(
        `INSERT INTO orders (
          public_id, user_id, email, name, phone, address, city, state, pincode, payment_method, promo_code,
          subtotal_paise, discount_paise, total_paise, gst_paise, gst_rate, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed', ?)`,
      )
      .run(
        pending,
        input.userId,
        email,
        name,
        phone,
        address,
        city,
        state,
        pin.pincode,
        input.paymentMethod,
        promo.ok ? promo.code : null,
        subtotal,
        discount,
        total,
        gst.gstPaise,
        gst.rate,
        new Date().toISOString(),
      );
    const orderId = Number(info.lastInsertRowid);
    const publicId = `RB${100000 + orderId}`;
    database.prepare("UPDATE orders SET public_id = ? WHERE id = ?").run(publicId, orderId);
    const insertItem = database.prepare(
      `INSERT INTO order_items (order_id, product_id, name_en, size, color, qty, price_paise) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const line of lines) {
      insertItem.run(orderId, line.productId, line.name.en, line.size, line.color, line.qty, line.pricePaise);
    }
    database.prepare("DELETE FROM cart_items WHERE cart_id = (SELECT id FROM carts WHERE owner_key = ?)").run(input.ownerKey);
    database.exec("COMMIT");
    return { publicId, totalPaise: total, gst };
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

export type OrderRecord = {
  id: number;
  publicId: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  promoCode: string | null;
  subtotalPaise: number;
  discountPaise: number;
  totalPaise: number;
  gstPaise: number;
  gstRate: number;
  status: OrderStatus;
  createdAt: string;
  items: { name: string; size: string; color: string; qty: number; pricePaise: number }[];
};

function readOrder(row: {
  id: number;
  public_id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: string;
  promo_code: string | null;
  subtotal_paise: number;
  discount_paise: number;
  total_paise: number;
  gst_paise: number;
  gst_rate: number;
  status: OrderStatus;
  created_at: string;
}): OrderRecord {
  const items = getDb()
    .prepare("SELECT name_en, size, color, qty, price_paise FROM order_items WHERE order_id = ?")
    .all(row.id) as { name_en: string; size: string; color: string; qty: number; price_paise: number }[];
  return {
    id: row.id,
    publicId: row.public_id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    promoCode: row.promo_code,
    subtotalPaise: row.subtotal_paise,
    discountPaise: row.discount_paise,
    totalPaise: row.total_paise,
    gstPaise: row.gst_paise,
    gstRate: row.gst_rate,
    status: row.status,
    createdAt: row.created_at,
    items: items.map((item) => ({
      name: item.name_en,
      size: item.size,
      color: item.color,
      qty: item.qty,
      pricePaise: item.price_paise,
    })),
  };
}

const ORDER_COLUMNS = `id, public_id, email, name, phone, address, city, state, pincode, payment_method, promo_code,
  subtotal_paise, discount_paise, total_paise, gst_paise, gst_rate, status, created_at`;

export function getOrder(publicId: string) {
  const row = getDb().prepare(`SELECT ${ORDER_COLUMNS} FROM orders WHERE public_id = ?`).get(publicId.trim().toUpperCase());
  return row ? readOrder(row as Parameters<typeof readOrder>[0]) : null;
}

export function listOrdersForUser(userId: number) {
  const rows = getDb().prepare(`SELECT ${ORDER_COLUMNS} FROM orders WHERE user_id = ? ORDER BY id DESC`).all(userId);
  return (rows as Parameters<typeof readOrder>[0][]).map(readOrder);
}

export function listAllOrders() {
  const rows = getDb().prepare(`SELECT ${ORDER_COLUMNS} FROM orders ORDER BY id DESC`).all();
  return (rows as Parameters<typeof readOrder>[0][]).map(readOrder);
}

export function setOrderStatus(id: number, status: string) {
  if (!STATUSES.has(status as OrderStatus)) return false;
  const info = getDb().prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  return info.changes === 1;
}

export function subscribeNewsletter(email: string) {
  const clean = email.trim().toLowerCase();
  if (!isEmail(clean)) return false;
  getDb().prepare("INSERT INTO newsletter (email, created_at) VALUES (?, ?) ON CONFLICT(email) DO NOTHING").run(clean, new Date().toISOString());
  return true;
}

export function saveMessage(input: { name: string; email: string; topic: string; body: string }) {
  const name = cleanText(input.name, 80);
  const email = cleanText(input.email, 120).toLowerCase();
  const topic = cleanText(input.topic, 40);
  const body = cleanText(input.body, 1000);
  if (!name || !isEmail(email) || !body || !["orders", "returns", "wholesale", "other"].includes(topic)) return false;
  getDb().prepare("INSERT INTO messages (name, email, topic, body, created_at) VALUES (?, ?, ?, ?, ?)").run(name, email, topic, body, new Date().toISOString());
  return true;
}

export function addReview(input: { productId: number; author: string; rating: number; title: string; body: string }) {
  const title = cleanText(input.title, 80);
  const body = cleanText(input.body, 500);
  const rating = Math.floor(input.rating);
  if (!title || !body || rating < 1 || rating > 5) return false;
  getDb()
    .prepare("INSERT INTO reviews (product_id, author, rating, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(input.productId, cleanText(input.author, 60), rating, title, body, new Date().toISOString());
  return true;
}
