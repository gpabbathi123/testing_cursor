import { cookies } from "next/headers";
import { CheckoutForm } from "@/components/checkout-form";
import { getCartLines } from "@/lib/cart";
import { parseLang, t } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { applyPromo } from "@/lib/promo";
import { readOwnerKey } from "@/lib/session";
import { splitGst } from "@/lib/gst";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const promo = typeof sp.promo === "string" ? sp.promo : "";
  const lines = getCartLines((await readOwnerKey()) ?? "");
  const subtotal = lines.reduce((sum, line) => sum + line.pricePaise * line.qty, 0);
  const promoResult = promo ? applyPromo(subtotal, promo) : null;
  const total = subtotal - (promoResult?.ok ? promoResult.discountPaise : 0);
  const gst = splitGst(Math.max(total, 0));

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_20rem]">
      <section>
        <h1 className="text-4xl font-black">{t(lang, "checkout.title")}</h1>
        <p className="mt-2 font-bold">{t(lang, "checkout.demo")}</p>
        <p className="mt-1 text-sm font-bold">{t(lang, "brand.demo")}</p>
        {lines.length === 0 ? <p className="mt-4 font-bold">{t(lang, "cart.empty")}</p> : <div className="mt-4"><CheckoutForm lang={lang} promo={promo} /></div>}
      </section>
      <aside className="chunk h-fit p-4">
        <h2 className="text-xl font-black">{t(lang, "checkout.summary")}</h2>
        <ul className="mt-3 grid gap-2">
          {lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3 font-bold">
              <span>{line.name[lang]} × {line.qty}</span>
              <span>{formatINR(line.pricePaise * line.qty, lang)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-black">{t(lang, "cart.total")}: {formatINR(total, lang)}</p>
        <p className="text-sm font-bold">{t(lang, "product.gst")}: {formatINR(gst.gstPaise, lang, true)}</p>
      </aside>
    </div>
  );
}
