import Link from "next/link";
import { cookies } from "next/headers";
import { ORDER_FLOW } from "@/lib/types";
import { parseLang, t } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { getOrder } from "@/lib/orders";
import { checkPincode } from "@/lib/pincode";

export const metadata = { title: "Track order" };

export default async function TrackPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const id = typeof sp.id === "string" ? sp.id : "";
  const order = id ? getOrder(id) : null;
  const pin = order ? checkPincode(order.pincode) : null;
  const placed = sp.placed === "1";
  const step = order ? ORDER_FLOW.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-4xl font-black">{t(lang, "track.title")}</h1>
      <p className="mt-2 font-bold">{t(lang, "track.hint")}</p>
      <form className="mt-4 flex gap-2" method="get">
        <label className="sr-only" htmlFor="order-id">{t(lang, "checkout.order")}</label>
        <input id="order-id" name="id" defaultValue={id} className="w-full rounded-full border-2 border-ink px-4 py-2 font-bold" />
        <button className="btn" type="submit">{t(lang, "track.lookup")}</button>
      </form>
      {placed && order ? <p className="mt-4 font-extrabold">{t(lang, "checkout.success")}</p> : null}
      {id && !order ? <p className="mt-4 font-bold">{t(lang, "track.missing")}</p> : null}
      {order ? (
        <section className="chunk mt-4 p-4">
          <h2 className="text-2xl font-black">{order.publicId}</h2>
          <p className="font-bold">{order.city}{pin?.ok ? ` · ${pin.etaDays} ${t(lang, "pin.days")}` : ""}</p>
          <ol className="mt-4 grid gap-2">
            {ORDER_FLOW.map((status, index) => (
              <li key={status} className={`rounded-full border-2 border-ink px-3 py-2 font-extrabold ${order.status === "cancelled" ? "" : index <= step ? "bg-gold" : ""}`}>
                {t(lang, `status.${status}`)}
              </li>
            ))}
            {order.status === "cancelled" ? <li className="rounded-full bg-crimson px-3 py-2 font-extrabold text-crimson-ink">{t(lang, "status.cancelled")}</li> : null}
          </ol>
          <ul className="mt-4 grid gap-1 font-bold">
            {order.items.map((item, index) => (
              <li key={`${item.name}-${index}`}>{item.name} · {item.size} · {item.color} × {item.qty}</li>
            ))}
          </ul>
          <p className="mt-3 font-black">{formatINR(order.totalPaise, lang)}</p>
          <p className="text-sm font-bold">{t(lang, "checkout.pay")}: {order.paymentMethod}</p>
          <Link className="mt-3 inline-block underline" href="/returns">{t(lang, "nav.returns")}</Link>
        </section>
      ) : null}
    </div>
  );
}
