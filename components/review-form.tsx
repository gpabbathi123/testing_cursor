"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function ReviewForm({ productId, lang }: { productId: number; lang: Lang }) {
  const router = useRouter();
  const [note, setNote] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        productId,
        rating: Number(form.get("rating")),
        title: form.get("title"),
        body: form.get("body"),
      }),
    });
    const data = (await response.json()) as { error?: string };
    setNote(response.ok ? t(lang, "product.thanks") : t(lang, `errors.${data.error ?? "format"}`));
    if (response.ok) {
      event.currentTarget.reset();
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="chunk mt-4 grid gap-3 p-4">
      <h3 className="font-black">{t(lang, "product.write")}</h3>
      <label className="field">
        {t(lang, "product.rating")}
        <input name="rating" type="number" min={1} max={5} required />
      </label>
      <label className="field">
        {t(lang, "admin.name")}
        <input name="title" required />
      </label>
      <label className="field">
        {t(lang, "contact.message")}
        <textarea name="body" required rows={3} />
      </label>
      <button className="btn" type="submit">{t(lang, "contact.send")}</button>
      {note ? <p role="status">{note}</p> : null}
    </form>
  );
}
