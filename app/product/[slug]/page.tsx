import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { BuyBox } from "@/components/buy-box";
import { Gallery } from "@/components/gallery";
import { ProductCard } from "@/components/product-card";
import { Price, Stars } from "@/components/price";
import { ReviewForm } from "@/components/review-form";
import { wishlistIds } from "@/lib/cart";
import { getProduct, listProducts, listReviews } from "@/lib/db";
import { splitGst } from "@/lib/gst";
import { parseLang, t } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { toCard } from "@/lib/present";
import { getUser, readOwnerKey } from "@/lib/session";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return { title: "Product" };
  return { title: product.name.en, description: product.description.en };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || !product.active) notFound();
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const wished = wishlistIds((await readOwnerKey()) ?? "");
  const card = toCard(product, lang, wished.includes(product.id));
  const gst = splitGst(product.pricePaise);
  const reviews = listReviews(product.id);
  const user = await getUser();
  const related = listProducts()
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name.en,
    description: product.description.en,
    image: product.image,
    brand: "Rangbaaz",
    offers: { "@type": "Offer", priceCurrency: "INR", price: (product.pricePaise / 100).toFixed(2), availability: product.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <article className="mx-auto grid max-w-6xl gap-8 px-4 py-6">
      <p className="font-bold">
        <Link href="/">{t(lang, "nav.home")}</Link> / <Link href={`/shop/${product.section}`}>{t(lang, `nav.${product.section}`)}</Link> / {product.name[lang]}
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        <Gallery src={card.image} alt={card.alt} zoomLabel={t(lang, "product.zoom")} closeLabel={t(lang, "common.close")} />
        <div>
          <p className="font-extrabold uppercase tracking-wide text-muted">{card.category}</p>
          <h1 className="mt-1 text-4xl font-black">{product.name[lang]}</h1>
          <Stars rating={product.rating} count={product.ratingCount} lang={lang} />
          <div className="mt-3">
            <Price paise={product.pricePaise} mrp={product.mrpPaise} lang={lang} large />
          </div>
          <p className="mt-1 text-sm font-bold">{t(lang, "product.gst")}: {formatINR(gst.gstPaise, lang, true)} ({gst.rate}%)</p>
          <p className="mt-4 text-lg font-semibold">{product.description[lang]}</p>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
            <div><dt className="text-muted">{t(lang, "product.fabric")}</dt><dd>{t(lang, `fabric.${product.fabric}`)}</dd></div>
            <div><dt className="text-muted">{t(lang, "product.region")}</dt><dd>{t(lang, `region.${product.region}`)}</dd></div>
            <div className="col-span-2"><dt className="text-muted">{t(lang, "product.occasion")}</dt><dd>{product.occasions.map((item) => t(lang, `occasion.${item}`)).join(", ")}</dd></div>
          </dl>
          {product.image.endsWith(".svg") ? <p className="mt-3 text-sm font-bold">{t(lang, "product.placeholder")}</p> : null}
          <div className="mt-4">
            <BuyBox product={card} />
          </div>
          <Link href="/size-guide" className="mt-3 inline-block font-extrabold underline">{t(lang, "nav.size")}</Link>
        </div>
      </div>
      <section>
        <h2 className="text-2xl font-black">{t(lang, "product.reviews")}</h2>
        <ul className="mt-3 grid gap-3">
          {reviews.map((review) => (
            <li key={review.id} className="chunk p-4">
              <Stars rating={review.rating} lang={lang} />
              <p className="font-black">{review.title}</p>
              <p>{review.body}</p>
              <p className="text-sm font-bold text-muted">{review.author}</p>
            </li>
          ))}
        </ul>
        {user ? <ReviewForm productId={product.id} lang={lang} /> : <p className="mt-3 font-bold"><Link href="/account/login" className="underline">{t(lang, "nav.login")}</Link></p>}
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-black">{t(lang, "product.related")}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={toCard(item, lang, wished.includes(item.id))} />
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
