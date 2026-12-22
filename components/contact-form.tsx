"use client";

import { FormEvent, useState } from "react";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function ContactForm({ lang }: { lang: Lang }) {
  const [note, setNote] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        topic: form.get("topic"),
        body: form.get("message"),
      }),
    });
    setNote(response.ok ? t(lang, "contact.sent") : t(lang, "errors.required"));
    if (response.ok) event.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="chunk mx-auto mt-8 grid max-w-xl gap-3 p-5">
      <h1 className="text-4xl font-black">{t(lang, "contact.title")}</h1>
      <p className="font-bold">{t(lang, "contact.intro")}</p>
      <p className="text-sm font-bold">{t(lang, "contact.privacy")}</p>
      <label className="field">{t(lang, "auth.name")}<input name="name" required /></label>
      <label className="field">{t(lang, "auth.email")}<input name="email" type="email" required /></label>
      <label className="field">
        {t(lang, "contact.topic")}
        <select name="topic" defaultValue="orders">
          <option value="orders">{t(lang, "topic.orders")}</option>
          <option value="returns">{t(lang, "topic.returns")}</option>
          <option value="wholesale">{t(lang, "topic.wholesale")}</option>
          <option value="other">{t(lang, "topic.other")}</option>
        </select>
      </label>
      <label className="field">{t(lang, "contact.message")}<textarea name="message" required rows={4} /></label>
      <button className="btn" type="submit">{t(lang, "contact.send")}</button>
      {note ? <p role="status" className="font-bold">{note}</p> : null}
    </form>
  );
}
