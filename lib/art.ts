import fs from "fs";
import path from "path";
import type { ProductSeed } from "./types";

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shape(category: string, fill: string) {
  const stroke = "#2A1814";
  const common = `fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"`;
  switch (category) {
    case "saree":
      return `<path ${common} d="M300 170c40 20 70 20 110 0l40 80-70 560-90 40-70-40 20-560z"/><path fill="none" stroke="${stroke}" stroke-width="5" d="M330 250h90M340 320h70M350 390h50"/>`;
    case "lehenga":
    case "skirts":
      return `<path ${common} d="M330 250h140l20 40 70 420H250l60-420z"/><path ${common} d="M355 180h90l20 70H335z"/>`;
    case "dupatta":
      return `<path ${common} d="M180 220l360 80-40 420L150 620z"/>`;
    case "jeans":
    case "chinos":
      return `<path ${common} d="M315 180h170l20 250-30 360h-70l-15-250-15 250h-70l-20-360z"/>`;
    case "shorts":
      return `<path ${common} d="M300 220h200l15 180-55 40-45-90-45 90-55-40z"/>`;
    case "dhoti":
      return `<path ${common} d="M300 200h200l30 520-80 40-50-280-50 280-80-40z"/>`;
    case "sherwani":
    case "bandhgala":
    case "nehru-jacket":
    case "suits":
      return `<path ${common} d="M250 230l70-50h160l70 50-30 470H280z"/><path fill="#2A1814" d="M385 190h30l20 150H365z"/>`;
    case "hoodie":
    case "hoodies":
      return `<path ${common} d="M280 210c20-50 160-50 200 0l40 40v400H240V250z"/><path fill="none" stroke="${stroke}" stroke-width="6" d="M300 200c30-40 130-40 160 0"/>`;
    case "tees":
    case "jhabla":
    case "tops":
      return `<path ${common} d="M250 250l70-40h160l70 40-40 60v360H290V310z"/>`;
    case "romper":
    case "jumpsuits":
    case "activewear":
      return `<path ${common} d="M300 200h200l30 80-20 220h-70V720H360V500h-50l-30-220z"/>`;
    case "dresses":
    case "anarkali":
    case "frock":
      return `<path ${common} d="M330 190h140l30 70-20 40 90 470H250l80-470-20-40z"/>`;
    case "co-ords":
    case "salwar-kameez":
    case "churidar":
      return `<path ${common} d="M325 180h150l25 50v250H300V230z"/><path ${common} d="M340 500h50l10 230h-70zM410 500h50l10 230h-70z"/>`;
    default:
      return `<path ${common} d="M300 190h200l35 70-25 460H290L265 260z"/><path fill="none" stroke="${stroke}" stroke-width="5" d="M370 210l30 40 30-40"/>`;
  }
}

export function renderProductSvg(product: Pick<ProductSeed, "name" | "category" | "colors">) {
  const fill = product.colors[0]?.hex ?? "#C8102E";
  const title = esc(`${product.name.en}. Illustration placeholder, not a photograph.`);
  const label = esc(product.name.en.slice(0, 42));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img">
  <title>${title}</title>
  <rect width="800" height="1000" fill="#EFE4D6"/>
  <rect x="36" y="36" width="728" height="928" rx="36" fill="#F7F1EA"/>
  <circle cx="140" cy="120" r="28" fill="#C8102E"/>
  <circle cx="168" cy="148" r="16" fill="#FFC83D"/>
  <ellipse cx="400" cy="860" rx="180" ry="28" fill="#2A1814" opacity="0.08"/>
  <g transform="translate(80 40) scale(0.9)">${shape(product.category, fill)}</g>
  <rect x="70" y="860" width="660" height="78" rx="18" fill="#1C1210"/>
  <text x="400" y="892" text-anchor="middle" fill="#FFC83D" font-family="Nunito, sans-serif" font-size="22" font-weight="800">${label}</text>
  <text x="400" y="918" text-anchor="middle" fill="#FFF6EC" font-family="Nunito, sans-serif" font-size="14" font-weight="700">PLACEHOLDER ILLUSTRATION · NOT A PHOTOGRAPH</text>
</svg>
`;
}

export function artPath(section: string, slug: string) {
  return path.join(process.cwd(), "public", "assets", "products", section, `${slug}.svg`);
}

export function writeProductArt(products: Pick<ProductSeed, "name" | "category" | "colors" | "section" | "slug">[]) {
  for (const product of products) {
    const file = artPath(product.section, product.slug);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, renderProductSvg(product));
  }
}
