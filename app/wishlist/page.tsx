import { cookies } from "next/headers";
import { ProductCard } from "@/components/product-card";
import { wishlistIds } from "@/lib/cart";
import { listProducts } from "@/lib/db";
import { parseLang, t } from "@/lib/i18n";
import { toCard } from "@/lib/present";
import { readOwnerKey } from "@/lib/session";

export const metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const ids = new Set(wishlistIds((await readOwnerKey()) ?? ""));
  const cards = listProducts().filter((product) => ids.has(product.id)).map((product) => toCard(product, lang, true));
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-4xl font-black">{t(lang, "nav.wishlist")}</h1>
      {cards.length === 0 ? <p className="mt-4 font-bold">{t(lang, "plp.none")}</p> : null}
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((card) => <ProductCard key={card.id} product={card} />)}
      </div>
    </div>
  );
}
