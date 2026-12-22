"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

type AddInput = { productId: number; size: string; color: string; qty: number };

type ShopValue = {
  lang: Lang;
  count: number;
  bump: boolean;
  add: (input: AddInput) => Promise<boolean>;
  toggleWish: (productId: number) => Promise<boolean | null>;
  toast: (message: string) => void;
};

const ShopContext = createContext<ShopValue | null>(null);

export function ShopProvider({ initialCount, lang, children }: { initialCount: number; lang: Lang; children: React.ReactNode }) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [bump, setBump] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);

  useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

  function toast(message: string) {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, text: message }]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 2800);
  }

  async function add(input: AddInput) {
    const response = await fetch("/api/cart", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await response.json()) as { count?: number; error?: string };
    if (!response.ok) {
      toast(t(lang, `errors.${data.error ?? "format"}`));
      return false;
    }
    setCount(data.count ?? count + input.qty);
    setBump(true);
    window.setTimeout(() => setBump(false), 400);
    toast(t(lang, "product.added"));
    router.refresh();
    return true;
  }

  async function toggleWish(productId: number) {
    const response = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    const data = (await response.json()) as { wished?: boolean; error?: string };
    if (!response.ok) {
      toast(t(lang, `errors.${data.error ?? "format"}`));
      return null;
    }
    toast(data.wished ? t(lang, "product.wishRemove") : t(lang, "product.wishOff"));
    router.refresh();
    return Boolean(data.wished);
  }

  return (
    <ShopContext.Provider value={{ lang, count, bump, add, toggleWish, toast }}>
      {children}
      <div className="toast-wrap" aria-live="polite">
        {toasts.map((item) => (
          <div className="toast" key={item.id} role="status">
            {item.text}
          </div>
        ))}
      </div>
    </ShopContext.Provider>
  );
}

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("Shop context missing");
  return value;
}
