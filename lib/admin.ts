import { getDb } from "./db";
import { writeProductArt } from "./art";
import { rupeesToPaise } from "./money";
import { ADULT_SIZES } from "./sizes";
import type { Section } from "./types";
import { isSection } from "./taxonomy";
import { cleanText, slugify } from "./validators";

export function updateProductAdmin(id: number, input: { price: number; stock: number; active: boolean }) {
  if (!Number.isFinite(input.price) || input.price < 1 || input.price > 500_000) return false;
  if (!Number.isInteger(input.stock) || input.stock < 0 || input.stock > 9999) return false;
  const info = getDb()
    .prepare("UPDATE products SET price_paise = ?, stock = ?, active = ? WHERE id = ?")
    .run(rupeesToPaise(input.price), input.stock, input.active ? 1 : 0, id);
  return info.changes === 1;
}

export function createProductAdmin(input: { name: string; section: string; category: string; price: number; stock: number }) {
  const name = cleanText(input.name, 80);
  if (!name || !isSection(input.section) || !input.category || input.price < 1 || input.stock < 0) return null;
  const section = input.section as Section;
  let slug = slugify(name) || `style-${Date.now()}`;
  const database = getDb();
  const taken = database.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
  if (taken) slug = `${slug}-${Date.now()}`;
  const colors = [{ name: { en: "Crimson", hi: "किरमीजी", te: "ఎరుపు" }, hex: "#C8102E" }];
  const blurb = {
    en: `${name} is a Rangbaaz studio piece in crimson cotton for everyday wear.`,
    hi: `${name} रोज़ के लिए किरमीजी सूती रंगबाज़ स्टूडियो कपड़ा है।`,
    te: `${name} రోజువారీ ఎరుపు పత్తి రంగ్‌బాజ్ స్టూడియో వస్త్రం.`,
  };
  const seed = {
    slug,
    section,
    category: input.category,
    name: { en: name, hi: name, te: name },
    colors,
  };
  writeProductArt([seed]);
  const info = database
    .prepare(
      `INSERT INTO products (
        slug, section, category, styles, audience, name_en, name_hi, name_te,
        description_en, description_hi, description_te, price_paise, mrp_paise,
        fabric, region, occasions, colors, sizes, rating, rating_count, stock, badge, active, image
      ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 'cotton', 'contemporary', ?, ?, ?, 0, 0, ?, 'New', 1, ?)`,
    )
    .run(
      slug,
      section,
      input.category,
      JSON.stringify(section === "kids" ? ["western"] : ["western"]),
      name,
      name,
      name,
      blurb.en,
      blurb.hi,
      blurb.te,
      rupeesToPaise(input.price),
      rupeesToPaise(input.price),
      JSON.stringify(["casual"]),
      JSON.stringify(colors),
      JSON.stringify(ADULT_SIZES),
      input.stock,
      `/assets/products/${section}/${slug}.svg`,
    );
  return Number(info.lastInsertRowid);
}
