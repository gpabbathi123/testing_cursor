import { t } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import type { Lang } from "@/lib/types";

export function Price({ paise, mrp, lang, large = false }: { paise: number; mrp?: number; lang: Lang; large?: boolean }) {
  const off = mrp && mrp > paise ? Math.round((1 - paise / mrp) * 100) : 0;
  return (
    <p className="flex flex-wrap items-baseline gap-2">
      <span className={large ? "text-2xl font-black" : "text-lg font-black"}>{formatINR(paise, lang)}</span>
      {off > 0 && mrp ? (
        <>
          <span className="text-sm font-bold text-muted line-through">{formatINR(mrp, lang)}</span>
          <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-extrabold text-ink">
            {off}% {t(lang, "product.off")}
          </span>
        </>
      ) : null}
    </p>
  );
}

export function Stars({ rating, count, lang }: { rating: number; count?: number; lang: Lang }) {
  const full = Math.round(rating);
  return (
    <p className="text-sm font-bold" aria-label={`${rating} ${t(lang, "a11y.stars")}`}>
      <span aria-hidden="true">{`${"★".repeat(full)}${"☆".repeat(5 - full)}`}</span> {rating.toFixed(1)}
      {count != null ? <span className="text-muted"> ({count})</span> : null}
    </p>
  );
}
