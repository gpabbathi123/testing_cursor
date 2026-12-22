import { productAlt } from "./alt";
import { t } from "./i18n";
import type { Lang, Product } from "./types";

const badges: Record<Lang, Record<string, string>> = {
  en: { New: "New", Bestseller: "Bestseller" },
  hi: { New: "नया", Bestseller: "बेस्टसेलर" },
  te: { New: "కొత్త", Bestseller: "బెస్ట్‌సెల్లర్" },
};

export type CardData = {
  id: number;
  slug: string;
  name: string;
  pricePaise: number;
  mrpPaise: number;
  image: string;
  alt: string;
  category: string;
  rating: number;
  ratingCount: number;
  badge: string | null;
  colors: { name: string; key: string; hex: string }[];
  sizes: string[];
  stock: number;
  wished: boolean;
};

export function toCard(product: Product, lang: Lang, wished = false): CardData {
  const color = product.colors[0];
  return {
    id: product.id,
    slug: product.slug,
    name: product.name[lang],
    pricePaise: product.pricePaise,
    mrpPaise: product.mrpPaise,
    image: product.image,
    alt: productAlt(lang, product.name[lang], color.name[lang], t(lang, `fabric.${product.fabric}`)),
    category: t(lang, `cat.${product.category}`),
    rating: product.rating,
    ratingCount: product.ratingCount,
    badge: product.badge ? badges[lang][product.badge] ?? product.badge : null,
    colors: product.colors.map((item) => ({ name: item.name[lang], key: item.name.en, hex: item.hex })),
    sizes: product.sizes,
    stock: product.stock,
    wished,
  };
}

export function defaultSize(sizes: string[]) {
  return sizes.includes("M") ? "M" : sizes[0];
}
