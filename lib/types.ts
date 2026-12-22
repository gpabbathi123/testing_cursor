export type Lang = "en" | "hi" | "te";
export type Section = "men" | "women" | "kids";
export type Audience = "boys" | "girls" | "infants";

export type L3 = Record<Lang, string>;

export type Colorway = {
  name: L3;
  hex: string;
};

export type ProductSeed = {
  slug: string;
  section: Section;
  category: string;
  styles: string[];
  audience?: Audience;
  name: L3;
  blurb: L3;
  price: number;
  mrp: number;
  fabric: string;
  region: string;
  occasions: string[];
  colors: Colorway[];
  sizes: string[];
  rating: number;
  ratingCount: number;
  stock: number;
  badge?: "New" | "Bestseller";
};

export type Product = {
  id: number;
  slug: string;
  section: Section;
  category: string;
  styles: string[];
  audience: Audience | null;
  name: L3;
  description: L3;
  pricePaise: number;
  mrpPaise: number;
  fabric: string;
  region: string;
  occasions: string[];
  colors: Colorway[];
  sizes: string[];
  rating: number;
  ratingCount: number;
  stock: number;
  badge: string | null;
  active: boolean;
  image: string;
};

export type Review = {
  id: number;
  productId: number;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
};

export type CartLine = {
  id: number;
  productId: number;
  slug: string;
  name: L3;
  image: string;
  size: string;
  color: string;
  qty: number;
  pricePaise: number;
  stock: number;
};

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "rating";

export type ProductQuery = {
  section?: Section;
  q?: string;
  categories: string[];
  styles: string[];
  occasions: string[];
  regions: string[];
  sizes: string[];
  colors: string[];
  fabrics: string[];
  audience?: string;
  minPaise?: number;
  maxPaise?: number;
  sort: SortKey;
  page: number;
  pageSize: number;
};

export type UserRole = "customer" | "admin";

export type User = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
};

export type PaymentMethod = "upi" | "card" | "netbanking" | "cod";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "out"
  | "delivered"
  | "cancelled";

export const ORDER_FLOW: OrderStatus[] = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "out",
  "delivered",
];
