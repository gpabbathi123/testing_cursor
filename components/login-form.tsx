"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
import { safeNext } from "@/lib/http";
import type { Lang } from "@/lib/types";

export function LoginForm({ lang, next }: { lang: Lang; next: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const dest = safeNext(next);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    const data = (await response.json()) as { error?: string; role?: string };
    if (!response.ok) {
      setError(t(lang, `errors.${data.error ?? "bad"}`));
      return;
    }
    router.push(data.role === "admin" && dest === "/account" ? "/admin" : dest);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="chunk mx-auto mt-10 grid max-w-md gap-3 p-5">
      <h1 className="text-3xl font-black">{t(lang, "auth.login")}</h1>
      <label className="field">{t(lang, "auth.email")}<input name="email" type="email" required autoComplete="username" /></label>
      <label className="field">{t(lang, "auth.password")}<input name="password" type="password" required autoComplete="current-password" /></label>
      {error ? <p role="alert" className="font-bold text-crimson">{error}</p> : null}
      <button className="btn" type="submit">{t(lang, "auth.login")}</button>
      <p className="font-bold">{t(lang, "auth.need")} <Link className="underline" href="/account/signup">{t(lang, "auth.signup")}</Link></p>
    </form>
  );
}
