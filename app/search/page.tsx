import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ShopScreen } from "@/components/shop-screen";
import { wishlistIds } from "@/lib/cart";
import { listProducts } from "@/lib/db";
import { parseLang, t } from "@/lib/i18n";
import { readOwnerKey } from "@/lib/session";
import { shopView } from "@/lib/shop-model";

export const metadata: Metadata = { title: "Search", description: "Search the Rangbaaz catalog." };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const view = shopView({
    lang,
    products: listProducts(),
    wished: wishlistIds((await readOwnerKey()) ?? ""),
    sp,
  });
  return (
    <ShopScreen
      lang={lang}
      title={t(lang, "nav.search")}
      tree={view.tree}
      cards={view.cards}
      total={view.result.total}
      page={view.result.page}
      pages={view.result.pages}
      action="/search"
      selected={view.selected}
      facets={view.facets}
      sort={view.query.sort}
      q={view.query.q}
    />
  );
}
