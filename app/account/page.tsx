import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { LogoutButton } from "@/components/logout-button";
import { parseLang, t } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { listOrdersForUser } from "@/lib/orders";
import { getUser } from "@/lib/session";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/account/login");
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const orders = listOrdersForUser(user.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-4xl font-black">{t(lang, "account.hello")}, {user.name}</h1>
      <p className="mt-2 font-bold">{user.email}</p>
      <div className="mt-4 flex gap-3">
        <LogoutButton label={t(lang, "nav.logout")} />
        {user.role === "admin" ? <Link className="btn btn-gold" href="/admin">{t(lang, "nav.admin")}</Link> : null}
      </div>
      <h2 className="mt-8 text-2xl font-black">{t(lang, "account.orders")}</h2>
      {orders.length === 0 ? <p className="mt-2 font-bold">{t(lang, "account.none")}</p> : null}
      <ul className="mt-3 grid gap-3">
        {orders.map((order) => (
          <li key={order.publicId} className="chunk p-4">
            <Link className="text-xl font-black underline" href={`/track?id=${order.publicId}`}>{order.publicId}</Link>
            <p className="font-bold">{t(lang, `status.${order.status}`)} · {formatINR(order.totalPaise, lang)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
