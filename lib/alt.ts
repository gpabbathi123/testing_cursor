import type { Lang } from "./types";

export function productAlt(lang: Lang, name: string, color: string, fabric: string) {
  const cloth = fabric.replace(/-/g, " ");
  if (lang === "hi") return `${name} की स्टूडियो कैटलॉग तस्वीर, ${color} ${cloth}.`;
  if (lang === "te") return `${name} యొక్క స్టూడియో కేటలాగ్ చిత్రం, ${color} ${cloth}.`;
  return `Studio catalog photo of ${name}, ${color} ${cloth}.`;
}
