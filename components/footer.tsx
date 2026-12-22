"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { t } from "@/lib/i18n";
import { useShop } from "./shop-context";

export function Footer() {
  const { lang, toast } = useShop();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: data.get("email") }),
    });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    toast(response.ok ? t(lang, "news.ok") : t(lang, `errors.${body.error ?? "format"}`));
    if (response.ok) event.currentTarget.reset();
  }

  return (
    <footer className="mt-16 border-t-2 border-ink bg-ink text-bg">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="text-2xl font-black text-gold">Rangbaaz</p>
          <p className="mt-2 font-bold">{t(lang, "brand.footer")}</p>
          <p className="mt-2 text-sm font-bold text-gold">{t(lang, "brand.demo")}</p>
          <p className="mt-4 text-sm">Gnaneshwar Pabbathi</p>
        </div>
        <nav className="grid gap-2 font-extrabold" aria-label="Footer">
          <Link href="/size-guide">{t(lang, "nav.size")}</Link>
          <Link href="/faq">{t(lang, "nav.faq")}</Link>
          <Link href="/returns">{t(lang, "nav.returns")}</Link>
          <Link href="/contact">{t(lang, "nav.contact")}</Link>
          <Link href="/track">{t(lang, "nav.track")}</Link>
        </nav>
        <form onSubmit={onSubmit} className="grid gap-2">
          <p className="text-xl font-black">{t(lang, "home.newsTitle")}</p>
          <p className="text-sm font-bold">{t(lang, "home.newsBody")}</p>
          <label className="sr-only" htmlFor="news-email">{t(lang, "home.email")}</label>
          <input id="news-email" name="email" type="email" required placeholder={t(lang, "home.email")} className="rounded-full border-2 border-gold bg-transparent px-4 py-2 font-bold text-bg" />
          <button className="btn btn-gold" type="submit" disabled={pending}>{t(lang, "home.subscribe")}</button>
        </form>
      </div>
    </footer>
  );
}
