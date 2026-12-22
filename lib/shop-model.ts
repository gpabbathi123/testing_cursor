import { t } from "./i18n";
import { queryProducts, readMulti, toProductQuery } from "./query";
import { toCard, type CardData } from "./present";
import { KIDS_AUDIENCES, KIDS_STYLES, MEN_TREE, WOMEN_TREE } from "./taxonomy";
import type { Lang, Product, Section } from "./types";

export function shopView(input: {
  lang: Lang;
  products: Product[];
  wished: number[];
  sp: Record<string, string | string[] | undefined>;
  section?: Section;
}) {
  const query = toProductQuery(input.sp, { section: input.section, pageSize: 12 });
  const result = queryProducts(input.products, query);
  const universe = input.products.filter((product) => !input.section || product.section === input.section);
  const wish = new Set(input.wished);
  const cards: CardData[] = result.items.map((product) => toCard(product, input.lang, wish.has(product.id)));
  const selected: Record<string, string[]> = {
    category: query.categories,
    occasion: query.occasions,
    region: query.regions,
    fabric: query.fabrics,
    size: query.sizes,
    color: query.colors,
    style: query.styles,
    audience: query.audience ? [query.audience] : [],
    min: readMulti(input.sp, "min"),
    max: readMulti(input.sp, "max"),
  };
  return { query, result, cards, selected, facets: facets(universe, input.lang, input.section), tree: tree(input.lang, input.section) };
}

function unique(products: Product[], pick: (product: Product) => string[]) {
  return [...new Set(products.flatMap(pick))].sort();
}

function facets(products: Product[], lang: Lang, section?: Section) {
  const groups = [
    {
      name: "category",
      legend: t(lang, "plp.category"),
      options: unique(products, (product) => [product.category]).map((value) => ({ value, label: t(lang, `cat.${value}`) })),
    },
    {
      name: "occasion",
      legend: t(lang, "product.occasion"),
      options: unique(products, (product) => product.occasions).map((value) => ({ value, label: t(lang, `occasion.${value}`) })),
    },
    {
      name: "region",
      legend: t(lang, "product.region"),
      options: unique(products, (product) => [product.region]).map((value) => ({ value, label: t(lang, `region.${value}`) })),
    },
    {
      name: "fabric",
      legend: t(lang, "product.fabric"),
      options: unique(products, (product) => [product.fabric]).map((value) => ({ value, label: t(lang, `fabric.${value}`) })),
    },
    {
      name: "size",
      legend: t(lang, "product.size"),
      options: unique(products, (product) => product.sizes).map((value) => ({ value, label: value })),
    },
    {
      name: "color",
      legend: t(lang, "product.color"),
      options: colorOptions(products, lang),
    },
  ];
  if (section === "kids" || !section) {
    groups.unshift(
      {
        name: "audience",
        legend: t(lang, "plp.audience"),
        options: KIDS_AUDIENCES.map((value) => ({ value, label: t(lang, `kids.${value}`) })),
      },
      {
        name: "style",
        legend: t(lang, "plp.style"),
        options: KIDS_STYLES.map((value) => ({ value, label: value === "western" ? t(lang, "section.western") : t(lang, `kids.${value}`) })),
      },
    );
  }
  return groups.filter((group) => group.options.length);
}

function colorOptions(products: Product[], lang: Lang) {
  const map = new Map<string, string>();
  for (const product of products) {
    for (const color of product.colors) {
      if (!map.has(color.name.en)) map.set(color.name.en, color.name[lang]);
    }
  }
  return [...map.entries()].map(([value, label]) => ({ value, label }));
}

function tree(lang: Lang, section?: Section) {
  if (section === "men" || section === "women") {
    const groups = section === "men" ? MEN_TREE : WOMEN_TREE;
    return (["indian", "western"] as const).map((style) => ({
      title: t(lang, `section.${style}`),
      links: groups[style].map((category) => ({
        href: `/shop/${section}?category=${category}`,
        label: t(lang, `cat.${category}`),
      })),
    }));
  }
  if (section === "kids") {
    return KIDS_AUDIENCES.map((audience) => ({
      title: t(lang, `kids.${audience}`),
      links: KIDS_STYLES.map((style) => ({
        href: `/shop/kids?audience=${audience}&style=${style}`,
        label: style === "western" ? t(lang, "section.western") : t(lang, `kids.${style}`),
      })),
    }));
  }
  return (["men", "women", "kids"] as const).map((item) => ({
    title: t(lang, `nav.${item}`),
    links: [{ href: `/shop/${item}`, label: t(lang, "home.viewAll") }],
  }));
}
