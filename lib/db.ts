import "server-only";
import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { seeds } from "@/data/products";
import { DEMO_ADMIN, DEMO_CUSTOMER } from "./demo-accounts";
import { hashPassword } from "./password";
import type { Product, Review } from "./types";

let db: DatabaseSync | null = null;

const REVIEWS: [string, number, string, string][] = [
  ["Meera Iyer", 5, "Colour stays honest", "The cloth matches the description and the stitching is even."],
  ["Arjun Deshmukh", 4, "True to the chart", "The Rangbaaz size guide matched the chest measurement."],
  ["Fatima Qureshi", 5, "Festive without fuss", "It stayed comfortable through a long evening."],
  ["Karthik Rao", 4, "Good everyday cloth", "Washed once on a gentle cycle. The colour held."],
  ["Lakshmi Nair", 5, "Border sits right", "The border is where the description said it would be."],
  ["Imran Shaikh", 4, "Comfortable fit", "Pockets are usable and the collar did not scratch."],
  ["Kavya Reddy", 5, "Easy fall", "The fall is easy and the lining does not itch."],
  ["Nikhil Banerjee", 3, "A little long on me", "Length ran long. The fabric itself is sound."],
];

export function closeDb() {
  db?.close();
  db = null;
}

export function getDb() {
  if (db) return db;
  const file = process.env.RB_DB_PATH || path.join(process.cwd(), "data", "rangbaaz.sqlite");
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const next = new DatabaseSync(file);
  next.exec("PRAGMA journal_mode = WAL");
  next.exec("PRAGMA foreign_keys = ON");
  migrate(next);
  seed(next);
  useCatalogPhotos(next);
  db = next;
  return next;
}

function migrate(database: DatabaseSync) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      section TEXT NOT NULL,
      category TEXT NOT NULL,
      styles TEXT NOT NULL,
      audience TEXT,
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      name_te TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_hi TEXT NOT NULL,
      description_te TEXT NOT NULL,
      price_paise INTEGER NOT NULL,
      mrp_paise INTEGER NOT NULL,
      fabric TEXT NOT NULL,
      region TEXT NOT NULL,
      occasions TEXT NOT NULL,
      colors TEXT NOT NULL,
      sizes TEXT NOT NULL,
      rating REAL NOT NULL,
      rating_count INTEGER NOT NULL,
      stock INTEGER NOT NULL,
      badge TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      image TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS carts (
      id INTEGER PRIMARY KEY,
      owner_key TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY,
      cart_id INTEGER NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      qty INTEGER NOT NULL,
      UNIQUE(cart_id, product_id, size, color)
    );
    CREATE TABLE IF NOT EXISTS wishlists (
      owner_key TEXT NOT NULL,
      product_id INTEGER NOT NULL REFERENCES products(id),
      PRIMARY KEY (owner_key, product_id)
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      public_id TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      promo_code TEXT,
      subtotal_paise INTEGER NOT NULL,
      discount_paise INTEGER NOT NULL,
      total_paise INTEGER NOT NULL,
      gst_paise INTEGER NOT NULL,
      gst_rate INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL,
      name_en TEXT NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      qty INTEGER NOT NULL,
      price_paise INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS newsletter (
      id INTEGER PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_products_section ON products(section);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
  `);
}

function useCatalogPhotos(database: DatabaseSync) {
  const rows = database.prepare("SELECT id, image FROM products WHERE image LIKE '%.svg'").all() as { id: number; image: string }[];
  const update = database.prepare("UPDATE products SET image = ? WHERE id = ?");
  for (const row of rows) {
    const next = row.image.replace(/\.svg$/, ".jpg");
    if (fs.existsSync(path.join(process.cwd(), "public", next))) update.run(next, row.id);
  }
}

function seed(database: DatabaseSync) {
  const count = database.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
  if (count.n === 0) {
    const insert = database.prepare(`INSERT INTO products (
      slug, section, category, styles, audience, name_en, name_hi, name_te,
      description_en, description_hi, description_te, price_paise, mrp_paise,
      fabric, region, occasions, colors, sizes, rating, rating_count, stock, badge, active, image
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`);
    const review = database.prepare(`INSERT INTO reviews (product_id, author, rating, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?)`);
    database.exec("BEGIN");
    try {
      seeds.forEach((seedProduct, index) => {
        const image = `/assets/products/${seedProduct.section}/${seedProduct.slug}.jpg`;
        const info = insert.run(
          seedProduct.slug,
          seedProduct.section,
          seedProduct.category,
          JSON.stringify(seedProduct.styles),
          seedProduct.audience ?? null,
          seedProduct.name.en,
          seedProduct.name.hi,
          seedProduct.name.te,
          seedProduct.blurb.en,
          seedProduct.blurb.hi,
          seedProduct.blurb.te,
          seedProduct.price * 100,
          seedProduct.mrp * 100,
          seedProduct.fabric,
          seedProduct.region,
          JSON.stringify(seedProduct.occasions),
          JSON.stringify(seedProduct.colors),
          JSON.stringify(seedProduct.sizes),
          seedProduct.rating,
          seedProduct.ratingCount,
          seedProduct.stock,
          seedProduct.badge ?? null,
          image,
        );
        const productId = Number(info.lastInsertRowid);
        for (const offset of [0, 1]) {
          const [author, rating, title, body] = REVIEWS[(index + offset) % REVIEWS.length];
          review.run(productId, author, rating, title, body, "2026-11-02");
        }
      });
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
  }
  const insertUser = database.prepare(`INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)`);
  for (const account of [DEMO_ADMIN, DEMO_CUSTOMER]) {
    const existing = database.prepare("SELECT id FROM users WHERE email = ?").get(account.email);
    if (!existing) {
      insertUser.run(account.email, account.name, hashPassword(account.password), account.role, new Date().toISOString());
    }
  }
}

type ProductRow = {
  id: number;
  slug: string;
  section: Product["section"];
  category: string;
  styles: string;
  audience: Product["audience"];
  name_en: string;
  name_hi: string;
  name_te: string;
  description_en: string;
  description_hi: string;
  description_te: string;
  price_paise: number;
  mrp_paise: number;
  fabric: string;
  region: string;
  occasions: string;
  colors: string;
  sizes: string;
  rating: number;
  rating_count: number;
  stock: number;
  badge: string | null;
  active: number;
  image: string;
};

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    section: row.section,
    category: row.category,
    styles: JSON.parse(row.styles),
    audience: row.audience,
    name: { en: row.name_en, hi: row.name_hi, te: row.name_te },
    description: { en: row.description_en, hi: row.description_hi, te: row.description_te },
    pricePaise: row.price_paise,
    mrpPaise: row.mrp_paise,
    fabric: row.fabric,
    region: row.region,
    occasions: JSON.parse(row.occasions),
    colors: JSON.parse(row.colors),
    sizes: JSON.parse(row.sizes),
    rating: row.rating,
    ratingCount: row.rating_count,
    stock: row.stock,
    badge: row.badge,
    active: row.active === 1,
    image: row.image,
  };
}

export function listProducts(includeHidden = false) {
  const sql = includeHidden ? "SELECT * FROM products ORDER BY id" : "SELECT * FROM products WHERE active = 1 ORDER BY id";
  return (getDb().prepare(sql).all() as ProductRow[]).map(mapProduct);
}

export function getProduct(slug: string) {
  const row = getDb().prepare("SELECT * FROM products WHERE slug = ?").get(slug) as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: number) {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function listReviews(productId: number): Review[] {
  const rows = getDb().prepare("SELECT * FROM reviews WHERE product_id = ? ORDER BY id").all(productId) as {
    id: number;
    product_id: number;
    author: string;
    rating: number;
    title: string;
    body: string;
    created_at: string;
  }[];
  return rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    author: row.author,
    rating: row.rating,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
  }));
}
