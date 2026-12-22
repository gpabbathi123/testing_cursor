"use client";

import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function LineQty({ id, qty, lang }: { id: number; qty: number; lang: Lang }) {
  const router = useRouter();

  async function update(next: number) {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, qty: next }),
    });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <button type="button" className="btn btn-ink px-3" aria-label={t(lang, "product.qty")} onClick={() => update(qty - 1)}>-</button>
      <span className="min-w-6 text-center font-black">{qty}</span>
      <button type="button" className="btn btn-ink px-3" aria-label={t(lang, "product.qty")} onClick={() => update(qty + 1)}>+</button>
      <button type="button" className="font-extrabold underline" onClick={() => update(0)}>{t(lang, "cart.remove")}</button>
    </div>
  );
}
