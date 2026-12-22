import type { Lang } from "./types";

function locale(lang: Lang) {
  if (lang === "hi") return "hi-IN";
  if (lang === "te") return "te-IN";
  return "en-IN";
}

export function formatINR(paise: number, lang: Lang = "en", exact = false) {
  const whole = paise % 100 === 0;
  return new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: exact || !whole ? 2 : 0,
    maximumFractionDigits: exact || !whole ? 2 : 0,
  }).format(paise / 100);
}

export function rupeesToPaise(rupees: number) {
  if (!Number.isFinite(rupees)) throw new Error("Invalid rupee amount");
  return Math.round(rupees * 100);
}
