import Link from "next/link";
import { cookies } from "next/headers";
import { Hero } from "@/components/hero";
import { ProductCard } from "@/components/product-card";
import { parseLang, t } from "@/lib/i18n";
import { wishlistIds } from "@/lib/cart";
import { listProducts } from "@/lib/db";
import { toCard } from "@/lib/present";
import { readOwnerKey } from "@/lib/session";
import { OCCASIONS, REGIONS } from "@/lib/taxonomy";

export default async function HomePage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const products = listProducts();
  const wished = new Set(wishlistIds((await readOwnerKey()) ?? ""));
  const featured = [...products].sort((a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || b.rating - a.rating).slice(0, 8);
  const counts = {
    men: products.filter((product) => product.section === "men").length,
    women: products.filter((product) => product.section === "women").length,
    kids: products.filter((product) => product.section === "kids").length,
  };

  return (
    <div>
      <Hero
        labels={{
          pause: t(lang, "hero.pause"),
          play: t(lang, "hero.play"),
          prev: t(lang, "hero.prev"),
          next: t(lang, "hero.next"),
          shop: t(lang, "hero.shop"),
          carousel: t(lang, "a11y.carousel"),
        }}
        slides={[
          { kicker: t(lang, "hero.s1k"), title: t(lang, "hero.s1t"), body: t(lang, "hero.s1b"), href: "/shop/women?occasion=wedding", tone: "crimson" },
          { kicker: t(lang, "hero.s2k"), title: t(lang, "hero.s2t"), body: t(lang, "hero.s2b"), href: "/shop/men?style=western", tone: "gold" },
          { kicker: t(lang, "hero.s3k"), title: t(lang, "hero.s3t"), body: t(lang, "hero.s3b"), href: "/shop/kids?style=festive", tone: "plum" },
        ]}
      />
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-8 md:grid-cols-3">
        {([
          ["men", counts.men, "home.menBody"],
          ["women", counts.women, "home.womenBody"],
          ["kids", counts.kids, "home.kidsBody"],
        ] as const).map(([section, count, body]) => (
          <Link key={section} id={`shop-${section}`} href={`/shop/${section}`} className="chunk block p-5 hover:-translate-y-1">
            <p className="text-4xl font-black">{t(lang, `nav.${section}`)}</p>
            <p className="mt-2 font-bold">{t(lang, body)}</p>
            <p className="mt-4 font-extrabold">{count} {t(lang, "plp.results")}</p>
          </Link>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-black">{t(lang, "home.occasions")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {OCCASIONS.map((occasion) => (
            <Link key={occasion} href={`/search?occasion=${occasion}`} className="rounded-full border-2 border-ink bg-gold px-4 py-2 font-extrabold text-ink">
              {t(lang, `occasion.${occasion}`)}
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-3xl font-black">{t(lang, "home.featured")}</h2>
          <Link href="/search" className="font-extrabold underline">{t(lang, "home.viewAll")}</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={toCard(product, lang, wished.has(product.id))} />
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-8">
        <h2 className="text-3xl font-black">{t(lang, "home.regional")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {REGIONS.map((region) => (
            <Link key={region} href={`/search?region=${region}`} className="rounded-full border-2 border-ink px-3 py-1 font-bold">
              {t(lang, `region.${region}`)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
