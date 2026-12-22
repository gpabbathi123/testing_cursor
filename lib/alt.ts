import type { Lang } from "./types";

export function productAlt(lang: Lang, name: string, color: string, fabric: string) {
  const cloth = fabric.replace(/-/g, " ");
  if (lang === "hi") return `${name} का चित्रण प्लेसहोल्डर, ${color} ${cloth}. यह फ़ोटो नहीं है।`;
  if (lang === "te") return `${name} యొక్క చిత్రీకరణ ప్లేస్‌హోల్డర్, ${color} ${cloth}. ఇది ఫోటో కాదు.`;
  return `Illustration placeholder of ${name}, ${color} ${cloth}. Not a photograph.`;
}
