import Link from "next/link";
import { ProductCard } from "./product-card";
import { SortSelect } from "./sort-select";
import { t } from "@/lib/i18n";
import type { CardData } from "@/lib/present";
import type { Lang } from "@/lib/types";

type Facet = { name: string; legend: string; options: { value: string; label: string }[] };
type Tree = { title: string; links: { href: string; label: string }[] };

export function ShopScreen({
  lang,
  title,
  intro,
  tree,
  cards,
  total,
  page,
  pages,
  action,
  selected,
  facets,
  sort,
  q,
}: {
  lang: Lang;
  title: string;
  intro?: string;
  tree: Tree[];
  cards: CardData[];
  total: number;
  page: number;
  pages: number;
  action: string;
  selected: Record<string, string[]>;
  facets: Facet[];
  sort: string;
  q?: string;
}) {
  const sorts = [
    ["featured", "sort.featured"],
    ["newest", "sort.newest"],
    ["price-asc", "sort.priceAsc"],
    ["price-desc", "sort.priceDesc"],
    ["rating", "sort.rating"],
  ] as const;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[16rem_1fr]">
      <aside className="grid gap-4">
        {intro ? (
          <div className="chunk bg-crimson p-4 text-crimson-ink">
            <h1 className="text-4xl font-black">{title}</h1>
            <p className="mt-2 font-bold">{intro}</p>
          </div>
        ) : (
          <h1 className="text-4xl font-black">{title}</h1>
        )}
        <nav aria-label={title} className="chunk p-4">
          {tree.map((group) => (
            <div key={group.title} className="mb-3">
              <p className="font-black">{group.title}</p>
              <ul className="mt-1 grid gap-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link className="font-bold underline-offset-2 hover:underline" href={link.href}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <details className="chunk p-4 lg:hidden" open>
          <summary className="cursor-pointer font-black">{t(lang, "plp.filters")}</summary>
          <FilterForm lang={lang} action={action} facets={facets} selected={selected} sort={sort} sorts={sorts} q={q} />
        </details>
        <div className="chunk hidden p-4 lg:block">
          <FilterForm lang={lang} action={action} facets={facets} selected={selected} sort={sort} sorts={sorts} q={q} />
        </div>
      </aside>
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <p className="font-extrabold">
            {t(lang, "common.showing")} {total} {t(lang, "plp.results")}
          </p>
          <Link href={action} className="font-extrabold underline">
            {t(lang, "plp.clear")}
          </Link>
        </div>
        {cards.length === 0 ? <p className="chunk p-6 font-bold">{t(lang, "plp.none")}</p> : null}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {cards.map((card) => (
            <ProductCard key={card.slug} product={card} />
          ))}
        </div>
        <nav className="mt-6 flex items-center justify-between font-extrabold" aria-label={t(lang, "common.page")}>
          {page > 1 ? <Link className="btn btn-ink" href={pageHref(action, selected, sort, q, page - 1)}>{t(lang, "common.prev")}</Link> : <span />}
          <span>
            {t(lang, "common.page")} {page} / {pages}
          </span>
          {page < pages ? <Link className="btn btn-ink" href={pageHref(action, selected, sort, q, page + 1)}>{t(lang, "common.next")}</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}

function FilterForm({
  lang,
  action,
  facets,
  selected,
  sort,
  sorts,
  q,
}: {
  lang: Lang;
  action: string;
  facets: Facet[];
  selected: Record<string, string[]>;
  sort: string;
  sorts: readonly (readonly [string, string])[];
  q?: string;
}) {
  return (
    <form method="get" action={action} className="grid gap-4">
      {q ? <input type="hidden" name="q" value={q} /> : null}
      <SortSelect
        value={sort}
        label={t(lang, "plp.sort")}
        options={sorts.map(([value, key]) => ({ value, label: t(lang, key) }))}
      />
      {facets.map((facet) => (
        <fieldset key={facet.name}>
          <legend className="font-black">{facet.legend}</legend>
          <div className="mt-2 grid max-h-40 gap-1 overflow-auto">
            {facet.options.map((option) => (
              <label key={option.value} className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" name={facet.name} value={option.value} defaultChecked={selected[facet.name]?.includes(option.value)} />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label className="field text-sm">
        {t(lang, "plp.min")}
        <input name="min" inputMode="numeric" defaultValue={selected.min?.[0] ?? ""} />
      </label>
      <label className="field text-sm">
        {t(lang, "plp.max")}
        <input name="max" inputMode="numeric" defaultValue={selected.max?.[0] ?? ""} />
      </label>
      <button className="btn" type="submit">
        {t(lang, "plp.apply")}
      </button>
    </form>
  );
}

function pageHref(action: string, selected: Record<string, string[]>, sort: string, q: string | undefined, page: number) {
  const params = new URLSearchParams();
  for (const [key, values] of Object.entries(selected)) {
    if (key === "min" || key === "max") continue;
    for (const value of values) params.append(key, value);
  }
  if (selected.min?.[0]) params.set("min", selected.min[0]);
  if (selected.max?.[0]) params.set("max", selected.max[0]);
  if (sort && sort !== "featured") params.set("sort", sort);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${action}?${qs}` : action;
}
