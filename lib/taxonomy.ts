import type { Section } from "./types";

export const SECTIONS: Section[] = ["men", "women", "kids"];

export const OCCASIONS = [
  "wedding",
  "festive",
  "diwali",
  "eid",
  "pongal",
  "office",
  "casual",
  "party",
] as const;

export const REGIONS = [
  "awadhi",
  "rajasthani",
  "banarasi",
  "south-silk",
  "kerala",
  "hyderabadi",
  "punjabi",
  "gujarati",
  "bengali",
  "kutch",
  "mughal",
  "contemporary",
] as const;

export const FABRICS = [
  "cotton",
  "silk",
  "silk-blend",
  "linen",
  "denim",
  "wool-blend",
  "georgette",
  "velvet",
  "chanderi",
  "tussar",
  "fleece",
  "jersey",
  "viscose",
  "brocade",
  "net",
  "cotton-silk",
] as const;

export const MEN_TREE = {
  indian: ["kurta", "sherwani", "nehru-jacket", "dhoti", "pathani", "bandhgala"],
  western: ["shirts", "tees", "jeans", "chinos", "suits", "hoodies", "activewear"],
} as const;

export const WOMEN_TREE = {
  indian: ["saree", "lehenga", "salwar-kameez", "anarkali", "kurti", "dupatta", "churidar"],
  western: ["dresses", "tops", "jeans", "skirts", "jumpsuits", "co-ords", "activewear"],
} as const;

export const KIDS_AUDIENCES = ["boys", "girls", "infants"] as const;
export const KIDS_STYLES = ["ethnic", "western", "festive", "school"] as const;

export const CATEGORIES = [
  ...MEN_TREE.indian,
  ...MEN_TREE.western,
  ...WOMEN_TREE.indian,
  ...WOMEN_TREE.western,
  "frock",
  "romper",
  "jhabla",
  "shorts",
] as const;

export function categoriesFor(section: Section): string[] {
  if (section === "men") return [...MEN_TREE.indian, ...MEN_TREE.western];
  if (section === "women") return [...WOMEN_TREE.indian, ...WOMEN_TREE.western];
  return ["kurta", "sherwani", "nehru-jacket", "lehenga", "anarkali", "salwar-kameez", "kurti", "frock", "shirts", "jeans", "tees", "hoodies", "shorts", "skirts", "activewear", "jhabla", "romper", "dhoti"];
}

export function isSection(value: string): value is Section {
  return value === "men" || value === "women" || value === "kids";
}
