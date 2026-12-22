import { describe, expect, it } from "vitest";
import { seeds } from "../data/products";
import { renderProductSvg } from "../lib/art";
import { productAlt } from "../lib/alt";
import { copyKeys, copyRow, FAQ } from "../lib/i18n";
import { splitGst } from "../lib/gst";
import { applyPromo } from "../lib/promo";
import { checkPincode } from "../lib/pincode";
import { queryProducts } from "../lib/query";
import type { Product } from "../lib/types";

describe("catalog", () => {
  it("keeps at least 30 styles in each room", () => {
    for (const section of ["men", "women", "kids"] as const) {
      expect(seeds.filter((product) => product.section === section).length).toBeGreaterThanOrEqual(30);
    }
  });

  it("writes a labeled placeholder for every style", () => {
    for (const product of seeds) {
      const svg = renderProductSvg(product);
      expect(svg).toContain("PLACEHOLDER ILLUSTRATION");
      expect(svg.toLowerCase()).toContain("not a photograph");
      expect(productAlt("en", product.name.en, product.colors[0].name.en, product.fabric)).toContain("Not a photograph");
    }
  });
});

describe("money and delivery", () => {
  it("splits GST inside the shelf price", () => {
    const low = splitGst(249900);
    expect(low.rate).toBe(5);
    expect(low.gstPaise + low.taxablePaise).toBe(249900);
    const high = splitGst(250100);
    expect(high.rate).toBe(18);
  });

  it("applies demo promo codes", () => {
    expect(applyPromo(100000, "RANG10")).toMatchObject({ ok: true, discountPaise: 10000 });
    expect(applyPromo(200000, "FESTIVE500").ok).toBe(false);
    expect(applyPromo(299900, "FESTIVE500")).toMatchObject({ ok: true, discountPaise: 50000 });
    expect(applyPromo(1_000_000, "BAZAAR20")).toMatchObject({ ok: true, discountPaise: 150000 });
    expect(applyPromo(500000, "NOPE").ok).toBe(false);
  });

  it("checks the local pincode map", () => {
    expect(checkPincode("560001")).toMatchObject({ ok: true, city: "Bengaluru" });
    expect(checkPincode("500034")).toMatchObject({ ok: true, etaDays: 1 });
    expect(checkPincode("999999")).toMatchObject({ ok: false, error: "unserviceable" });
    expect(checkPincode("000000").ok).toBe(false);
  });
});

describe("language", () => {
  it("has English, Hindi and Telugu for every label", () => {
    for (const key of copyKeys()) {
      const row = copyRow(key);
      expect(row?.[0].length).toBeGreaterThan(0);
      expect(row?.[1].length).toBeGreaterThan(0);
      expect(row?.[2].length).toBeGreaterThan(0);
    }
    expect(FAQ.hi).toHaveLength(FAQ.en.length);
    expect(FAQ.te).toHaveLength(FAQ.en.length);
  });
});

describe("filters", () => {
  it("filters a section by occasion", () => {
    const products: Product[] = seeds.slice(0, 5).map((seed, index) => ({
      id: index + 1,
      slug: seed.slug,
      section: seed.section,
      category: seed.category,
      styles: seed.styles,
      audience: seed.audience ?? null,
      name: seed.name,
      description: seed.blurb,
      pricePaise: seed.price * 100,
      mrpPaise: seed.mrp * 100,
      fabric: seed.fabric,
      region: seed.region,
      occasions: seed.occasions,
      colors: seed.colors,
      sizes: seed.sizes,
      rating: seed.rating,
      ratingCount: seed.ratingCount,
      stock: seed.stock,
      badge: seed.badge ?? null,
      active: true,
      image: `/assets/products/${seed.section}/${seed.slug}.svg`,
    }));
    const wedding = queryProducts(products, {
      section: "men",
      categories: [],
      styles: [],
      occasions: ["wedding"],
      regions: [],
      sizes: [],
      colors: [],
      fabrics: [],
      sort: "price-asc",
      page: 1,
      pageSize: 12,
    });
    expect(wedding.items.every((item) => item.occasions.includes("wedding"))).toBe(true);
    expect(wedding.items.map((item) => item.pricePaise)).toEqual([...wedding.items.map((item) => item.pricePaise)].sort((a, b) => a - b));
  });
});
