"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function SignupForm({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: form.get("name"), email: form.get("email"), password: form.get("password") }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(t(lang, `errors.${data.error ?? "format"}`));
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="chunk mx-auto mt-10 grid max-w-md gap-3 p-5">
      <h1 className="text-3xl font-black">{t(lang, "auth.signup")}</h1>
      <p className="text-sm font-bold">{t(lang, "brand.demo")}</p>
      <label className="field">{t(lang, "auth.name")}<input name="name" required /></label>
      <label className="field">{t(lang, "auth.email")}<input name="email" type="email" required autoComplete="email" /></label>
      <label className="field">{t(lang, "auth.password")}<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
      {error ? <p role="alert" className="font-bold text-crimson">{error}</p> : null}
      <button className="btn" type="submit">{t(lang, "auth.signup")}</button>
      <p className="font-bold">{t(lang, "auth.have")} <Link className="underline" href="/account/login">{t(lang, "auth.login")}</Link></p>
    </form>
  );
}
