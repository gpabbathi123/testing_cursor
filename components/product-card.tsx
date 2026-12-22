"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { defaultSize, type CardData } from "@/lib/present";
import { t } from "@/lib/i18n";
import { Price, Stars } from "./price";
import { useShop } from "./shop-context";

export function ProductCard({ product }: { product: CardData }) {
  const { lang, add, toggleWish } = useShop();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(defaultSize(product.sizes));
  const [color, setColor] = useState(product.colors[0]?.key ?? "");
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open]);

  async function onAdd(chosenSize = size) {
    if (!product.stock || busy) return;
    setBusy(true);
    const ok = await add({ productId: product.id, size: chosenSize, color, qty: 1 });
    setBusy(false);
    if (ok) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 700);
      setOpen(false);
    }
  }

  return (
    <article className="product-card chunk relative flex h-full flex-col overflow-hidden">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] bg-line">
        <img src={product.image} alt={product.alt} width={800} height={1000} className="h-full w-full object-cover" />
        {product.badge ? <span className="absolute left-3 top-3 rounded-full bg-gold px-2 py-1 text-xs font-extrabold text-ink">{product.badge}</span> : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{product.category}</p>
        <h3 className="text-lg font-black leading-tight">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <Price paise={product.pricePaise} mrp={product.mrpPaise} lang={lang} />
        <Stars rating={product.rating} lang={lang} />
        <div className="card-actions mt-auto flex gap-2 pt-2">
          <button type="button" className="btn flex-1 px-3" disabled={!product.stock || busy} onClick={() => onAdd(defaultSize(product.sizes))}>
            {added ? t(lang, "product.added") : product.stock ? t(lang, "product.add") : t(lang, "product.out")}
          </button>
          <button type="button" className="btn btn-gold px-3" onClick={() => setOpen(true)}>
            {t(lang, "product.quick")}
          </button>
        </div>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={`qv-${product.id}`} tabIndex={-1} className="chunk grid w-full max-w-3xl gap-4 p-4 md:grid-cols-2">
            <img src={product.image} alt={product.alt} width={800} height={1000} className="aspect-[4/5] w-full rounded-2xl object-cover" />
            <div>
              <h2 id={`qv-${product.id}`} className="text-2xl font-black">{product.name}</h2>
              <Price paise={product.pricePaise} mrp={product.mrpPaise} lang={lang} />
              <fieldset className="mt-3">
                <legend className="font-extrabold">{t(lang, "product.size")}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((item) => (
                    <button key={item} type="button" aria-pressed={size === item} className={`rounded-full border-2 border-ink px-3 py-1 font-extrabold ${size === item ? "bg-ink text-bg" : ""}`} onClick={() => setSize(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-3">
                <legend className="font-extrabold">{t(lang, "product.color")}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.colors.map((item) => (
                    <button key={item.key} type="button" aria-pressed={color === item.key} className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-3 py-1 font-bold" onClick={() => setColor(item.key)}>
                      <span className="h-4 w-4 rounded-full border border-ink" style={{ background: item.hex }} />
                      {item.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn" disabled={!product.stock || busy} onClick={() => onAdd(size)}>
                  {product.stock ? t(lang, "product.add") : t(lang, "product.out")}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => toggleWish(product.id)}>
                  {product.wished ? t(lang, "product.wishRemove") : t(lang, "product.wishAdd")}
                </button>
                <button type="button" className="btn btn-ink" onClick={() => setOpen(false)}>
                  {t(lang, "common.close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}
