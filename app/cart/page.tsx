import Link from "next/link";
import { cookies } from "next/headers";
import { LineQty } from "@/components/line-qty";
import { Price } from "@/components/price";
import { getCartLines } from "@/lib/cart";
import { splitGst } from "@/lib/gst";
import { parseLang, t } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { productAlt } from "@/lib/alt";
import { applyPromo } from "@/lib/promo";
import { readOwnerKey } from "@/lib/session";

export const metadata = { title: "Cart" };

export default async function CartPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const promo = typeof sp.promo === "string" ? sp.promo : "";
  const lines = getCartLines((await readOwnerKey()) ?? "");
  const subtotal = lines.reduce((sum, line) => sum + line.pricePaise * line.qty, 0);
  const promoResult = promo ? applyPromo(subtotal, promo) : null;
  const discount = promoResult?.ok ? promoResult.discountPaise : 0;
  const total = subtotal - discount;
  const gst = splitGst(Math.max(total, 0));

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_20rem]">
      <section>
        <h1 className="text-4xl font-black">{t(lang, "cart.title")}</h1>
        {lines.length === 0 ? <p className="mt-4 font-bold">{t(lang, "cart.empty")}</p> : null}
        <ul className="mt-4 grid gap-3">
          {lines.map((line) => (
            <li key={line.id} className="chunk grid grid-cols-[6rem_1fr] gap-3 p-3">
              <img src={line.image} alt={productAlt(lang, line.name[lang], line.color, "")} width={200} height={250} className="aspect-[4/5] rounded-xl object-cover" />
              <div>
                <Link href={`/product/${line.slug}`} className="text-xl font-black">{line.name[lang]}</Link>
                <p className="font-bold">{line.size} · {line.color}</p>
                <Price paise={line.pricePaise} lang={lang} />
                <LineQty id={line.id} qty={line.qty} lang={lang} />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <aside className="chunk h-fit p-4">
        <p className="flex justify-between font-bold"><span>{t(lang, "cart.subtotal")}</span><span>{formatINR(subtotal, lang)}</span></p>
        <p className="mt-2 flex justify-between font-bold"><span>{t(lang, "cart.discount")}</span><span>-{formatINR(discount, lang)}</span></p>
        <p className="mt-2 flex justify-between text-xl font-black"><span>{t(lang, "cart.total")}</span><span>{formatINR(total, lang)}</span></p>
        <p className="mt-1 text-sm font-bold">{t(lang, "cart.gst")}: {formatINR(gst.gstPaise, lang, true)}</p>
        {promoResult && !promoResult.ok ? <p className="mt-2 font-bold text-crimson">{t(lang, promoResult.error === "minimum" ? "errors.minimum" : "errors.invalid")}</p> : null}
        <form className="mt-3 flex gap-2" method="get">
          <label className="sr-only" htmlFor="promo">{t(lang, "cart.promo")}</label>
          <input id="promo" name="promo" defaultValue={promo} placeholder="RANG10" className="w-full rounded-full border-2 border-ink px-3 py-2 font-bold" />
          <button className="btn btn-ink" type="submit">{t(lang, "cart.apply")}</button>
        </form>
        <ul className="mt-3 grid gap-1 text-sm font-bold">
          {["RANG10", "FESTIVE500", "WELCOME15", "BAZAAR20"].map((code) => (
            <li key={code}>{code}: {t(lang, `promo.${code}`)}</li>
          ))}
        </ul>
        <Link href={lines.length ? `/checkout?promo=${encodeURIComponent(promo)}` : "/checkout"} className={`btn mt-4 w-full ${lines.length ? "" : "pointer-events-none opacity-50"}`}>
          {t(lang, "cart.checkout")}
        </Link>
        <Link href="/" className="mt-3 block text-center font-extrabold underline">{t(lang, "cart.continue")}</Link>
      </aside>
    </div>
  );
}
