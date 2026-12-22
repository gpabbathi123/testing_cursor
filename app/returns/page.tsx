import { cookies } from "next/headers";
import { RETURNS, parseLang, t } from "@/lib/i18n";

export const metadata = { title: "Returns" };

export default async function ReturnsPage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-4xl font-black">{t(lang, "returns.title")}</h1>
      {RETURNS[lang].map((paragraph) => (
        <p key={paragraph} className="mt-4 text-lg font-semibold">{paragraph}</p>
      ))}
    </div>
  );
}
