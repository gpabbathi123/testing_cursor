"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "./logo";
import { useShop } from "./shop-context";
import { t } from "@/lib/i18n";

export function Header({ userName, isAdmin }: { userName?: string; isAdmin: boolean }) {
  const { lang, count, bump } = useShop();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function applyTheme(next: "light" | "dark") {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("rb-theme", next);
  }

  async function setLang(next: string) {
    await fetch("/api/prefs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang: next }),
    });
    router.refresh();
  }

  const links = [
    ["/shop/men", t(lang, "nav.men")],
    ["/shop/women", t(lang, "nav.women")],
    ["/shop/kids", t(lang, "nav.kids")],
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <button className="btn-ghost btn px-3 md:hidden" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? t(lang, "nav.close") : t(lang, "nav.menu")}
        </button>
        <Link href="/" aria-label="Rangbaaz" className="mr-auto md:mr-0">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 text-lg font-black hover:bg-gold">
              {label}
            </Link>
          ))}
        </nav>
        <form action="/search" className="hidden min-w-0 flex-1 md:block" role="search">
          <label className="sr-only" htmlFor="q">
            {t(lang, "nav.search")}
          </label>
          <input id="q" name="q" placeholder={t(lang, "common.search")} className="w-full rounded-full border-2 border-ink bg-card px-4 py-2 font-bold" />
        </form>
        <label className="sr-only" htmlFor="lang">
          {t(lang, "common.language")}
        </label>
        <select id="lang" className="rounded-full border-2 border-ink bg-card px-2 py-2 text-sm font-extrabold" value={lang} aria-label={t(lang, "common.language")} onChange={(event) => setLang(event.target.value)}>
          <option value="en">EN</option>
          <option value="hi">हि</option>
          <option value="te">తె</option>
        </select>
        <button className="btn-ghost btn hidden px-3 sm:inline-flex" type="button" onClick={() => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? t(lang, "common.light") : t(lang, "common.dark")}
        </button>
        <Link href="/wishlist" className="hidden font-extrabold sm:inline">
          {t(lang, "nav.wishlist")}
        </Link>
        <Link href={userName ? "/account" : "/account/login"} className="hidden font-extrabold lg:inline">
          {userName ? userName.split(" ")[0] : t(lang, "nav.login")}
        </Link>
        {isAdmin ? (
          <Link href="/admin" className="hidden font-extrabold lg:inline">
            {t(lang, "nav.admin")}
          </Link>
        ) : null}
        <Link href="/cart" className="btn btn-gold px-4 py-3 text-base" aria-label={`${t(lang, "a11y.cart")} ${count}`}>
          {t(lang, "nav.cart")}
          <span data-testid="cart-count" className={`inline-grid h-7 min-w-7 place-items-center rounded-full bg-crimson px-1 text-sm text-crimson-ink ${bump ? "bump" : ""}`}>
            {count}
          </span>
        </Link>
      </div>
      {open ? (
        <nav className="grid gap-2 border-t-2 border-ink px-4 py-4 md:hidden" aria-label="Mobile">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="text-2xl font-black" onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <form action="/search">
            <input name="q" placeholder={t(lang, "common.search")} className="w-full rounded-full border-2 border-ink bg-card px-4 py-2 font-bold" aria-label={t(lang, "nav.search")} />
          </form>
          <Link href="/wishlist">{t(lang, "nav.wishlist")}</Link>
          <Link href={userName ? "/account" : "/account/login"}>{userName ?? t(lang, "nav.account")}</Link>
          <button type="button" className="text-left font-extrabold" onClick={() => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}>
            {t(lang, "common.dark")} / {t(lang, "common.light")}
          </button>
        </nav>
      ) : null}
    </header>
  );
}
