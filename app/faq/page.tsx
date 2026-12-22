import { cookies } from "next/headers";
import { FAQ, parseLang, t } from "@/lib/i18n";

export const metadata = { title: "FAQ" };

export default async function FaqPage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-4xl font-black">{t(lang, "faq.title")}</h1>
      <div className="mt-4 grid gap-3">
        {FAQ[lang].map((item) => (
          <details key={item.q} className="chunk p-4">
            <summary className="cursor-pointer text-lg font-black">{item.q}</summary>
            <p className="mt-2 font-semibold">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
