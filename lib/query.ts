import type { Product, ProductQuery, SortKey } from "./types";

const SORTS = new Set<SortKey>(["featured", "newest", "price-asc", "price-desc", "rating"]);

export function parseSort(value: string | undefined): SortKey {
  return value && SORTS.has(value as SortKey) ? (value as SortKey) : "featured";
}

export function queryProducts(products: Product[], query: ProductQuery) {
  const q = query.q?.trim().toLowerCase() ?? "";
  let items = products.filter((product) => {
    if (!product.active) return false;
    if (query.section && product.section !== query.section) return false;
    if (query.audience && product.audience !== query.audience) return false;
    if (query.categories.length && !query.categories.includes(product.category)) return false;
    if (query.styles.length && !query.styles.some((style) => product.styles.includes(style))) return false;
    if (query.occasions.length && !query.occasions.some((item) => product.occasions.includes(item))) return false;
    if (query.regions.length && !query.regions.includes(product.region)) return false;
    if (query.fabrics.length && !query.fabrics.includes(product.fabric)) return false;
    if (query.sizes.length && !query.sizes.some((size) => product.sizes.includes(size))) return false;
    if (query.colors.length) {
      const names = product.colors.map((color) => color.name.en.toLowerCase());
      if (!query.colors.some((color) => names.includes(color.toLowerCase()))) return false;
    }
    if (query.minPaise != null && product.pricePaise < query.minPaise) return false;
    if (query.maxPaise != null && product.pricePaise > query.maxPaise) return false;
    if (q) {
      const hay = [product.name.en, product.name.hi, product.name.te, product.description.en, product.category, product.fabric, product.region]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  items = [...items].sort((a, b) => compare(a, b, query.sort));
  const total = items.length;
  const pageSize = query.pageSize;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(query.page, 1), pages);
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total, page, pages };
}

function compare(a: Product, b: Product, sort: SortKey) {
  if (sort === "price-asc") return a.pricePaise - b.pricePaise || a.id - b.id;
  if (sort === "price-desc") return b.pricePaise - a.pricePaise || a.id - b.id;
  if (sort === "newest") return b.id - a.id;
  if (sort === "rating") return b.rating - a.rating || b.ratingCount - a.ratingCount || a.id - b.id;
  const rank = (product: Product) => (product.badge === "Bestseller" ? 2 : product.badge === "New" ? 1 : 0);
  return rank(b) - rank(a) || b.rating - a.rating || a.id - b.id;
}

export function readMulti(sp: Record<string, string | string[] | undefined>, key: string) {
  const value = sp[key];
  if (!value) return [];
  return (Array.isArray(value) ? value : [value])
    .flatMap((part) => part.split(","))
    .map((part) => part.trim())
    .filter(Boolean);
}

export function toProductQuery(
  sp: Record<string, string | string[] | undefined>,
  extras: Partial<ProductQuery> = {},
): ProductQuery {
  const min = numberOrUndef(first(sp.min));
  const max = numberOrUndef(first(sp.max));
  return {
    section: extras.section,
    q: first(sp.q)?.trim() || extras.q,
    categories: readMulti(sp, "category"),
    styles: readMulti(sp, "style"),
    occasions: readMulti(sp, "occasion"),
    regions: readMulti(sp, "region"),
    sizes: readMulti(sp, "size"),
    colors: readMulti(sp, "color"),
    fabrics: readMulti(sp, "fabric"),
    audience: first(sp.audience) || undefined,
    minPaise: min != null ? Math.round(min * 100) : undefined,
    maxPaise: max != null ? Math.round(max * 100) : undefined,
    sort: parseSort(first(sp.sort)),
    page: Math.max(1, Number(first(sp.page)) || 1),
    pageSize: extras.pageSize ?? 12,
  };
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function numberOrUndef(value: string | undefined) {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
