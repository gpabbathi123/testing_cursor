"use client";

import { useState } from "react";
import type { CardData } from "@/lib/present";
import { t } from "@/lib/i18n";
import { useShop } from "./shop-context";

export function BuyBox({ product }: { product: CardData }) {
  const { lang, add, toggleWish, toast } = useShop();
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState(product.colors[0]?.key ?? "");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  async function onAdd() {
    if (!size) {
      toast(t(lang, "product.choose"));
      return;
    }
    setBusy(true);
    await add({ productId: product.id, size, color, qty });
    setBusy(false);
  }

  return (
    <div className="grid gap-4">
      <fieldset>
        <legend className="font-black">{t(lang, "product.size")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {product.sizes.map((item) => (
            <button key={item} type="button" aria-pressed={size === item} className={`rounded-full border-2 border-ink px-3 py-2 font-extrabold ${size === item ? "bg-ink text-bg" : "bg-card"}`} onClick={() => setSize(item)}>
              {item}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-black">{t(lang, "product.color")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {product.colors.map((item) => (
            <button key={item.key} type="button" aria-pressed={color === item.key} className={`inline-flex items-center gap-2 rounded-full border-2 border-ink px-3 py-2 font-bold ${color === item.key ? "bg-gold" : "bg-card"}`} onClick={() => setColor(item.key)}>
              <span className="h-4 w-4 rounded-full border border-ink" style={{ background: item.hex }} />
              {item.name}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="field max-w-[8rem]">
        {t(lang, "product.qty")}
        <input type="number" min={1} max={5} value={qty} onChange={(event) => setQty(Math.min(5, Math.max(1, Number(event.target.value) || 1)))} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={!product.stock || busy} onClick={onAdd}>
          {product.stock ? t(lang, "product.add") : t(lang, "product.out")}
        </button>
        <button type="button" className="btn btn-gold" onClick={() => toggleWish(product.id)}>
          {product.wished ? t(lang, "product.wishRemove") : t(lang, "product.wishAdd")}
        </button>
      </div>
      {product.stock > 0 && product.stock <= 5 ? <p className="font-extrabold text-crimson">{t(lang, "product.low")}</p> : null}
    </div>
  );
}
