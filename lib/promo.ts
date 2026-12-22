export type Promo = {
  code: string;
  label: string;
  type: "percent" | "flat";
  /** Percent points, or flat discount in paise. */
  value: number;
  minPaise: number;
  /** Maximum discount in paise. Null means no cap. */
  capPaise: number | null;
};

export const PROMOS: Promo[] = [
  {
    code: "RANG10",
    label: "10% off",
    type: "percent",
    value: 10,
    minPaise: 0,
    capPaise: null,
  },
  {
    code: "FESTIVE500",
    label: "₹500 off orders of ₹2,999 or more",
    type: "flat",
    value: 50_000,
    minPaise: 299_900,
    capPaise: null,
  },
  {
    code: "WELCOME15",
    label: "15% off from ₹999, capped at ₹750",
    type: "percent",
    value: 15,
    minPaise: 99_900,
    capPaise: 75_000,
  },
  {
    code: "BAZAAR20",
    label: "20% off, capped at ₹1,500",
    type: "percent",
    value: 20,
    minPaise: 0,
    capPaise: 150_000,
  },
];

export type PromoResult =
  | { ok: true; code: string; discountPaise: number; label: string }
  | { ok: false; error: "empty" | "invalid" | "minimum" };

export function applyPromo(subtotalPaise: number, rawCode: string | null | undefined): PromoResult {
  const code = (rawCode ?? "").trim().toUpperCase();
  if (!code) return { ok: false, error: "empty" };
  const promo = PROMOS.find((item) => item.code === code);
  if (!promo) return { ok: false, error: "invalid" };
  if (subtotalPaise < promo.minPaise) return { ok: false, error: "minimum" };
  let discount = promo.type === "percent" ? Math.round((subtotalPaise * promo.value) / 100) : promo.value;
  if (promo.capPaise != null) discount = Math.min(discount, promo.capPaise);
  discount = Math.min(discount, subtotalPaise);
  return { ok: true, code: promo.code, discountPaise: discount, label: promo.label };
}
