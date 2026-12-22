import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ShopScreen } from "@/components/shop-screen";
import { wishlistIds } from "@/lib/cart";
import { listProducts } from "@/lib/db";
import { parseLang, t } from "@/lib/i18n";
import { readOwnerKey } from "@/lib/session";
import { shopView } from "@/lib/shop-model";
import { isSection } from "@/lib/taxonomy";

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  if (!isSection(section)) return { title: "Shop" };
  const title = section === "men" ? "Men" : section === "women" ? "Women" : "Kids";
  return { title, description: `Shop Rangbaaz ${title.toLowerCase()} clothing. Prices in INR, GST included.` };
}

export default async function SectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const sp = await searchParams;
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const view = shopView({
    lang,
    products: listProducts(),
    wished: wishlistIds((await readOwnerKey()) ?? ""),
    sp,
    section,
  });
  const copy = section === "men" ? "home.menBody" : section === "women" ? "home.womenBody" : "home.kidsBody";
  return (
    <ShopScreen
      lang={lang}
      title={t(lang, `nav.${section}`)}
      intro={t(lang, copy)}
      tree={view.tree}
      cards={view.cards}
      total={view.result.total}
      page={view.result.page}
      pages={view.result.pages}
      action={`/shop/${section}`}
      selected={view.selected}
      facets={view.facets}
      sort={view.query.sort}
      q={view.query.q}
    />
  );
}
