import { cookies } from "next/headers";
import { parseLang, t } from "@/lib/i18n";
import { INFANT_CHART, KIDS_CHART, MEN_CHART, SAREE_NOTE, WOMEN_CHART } from "@/lib/sizes";

export const metadata = { title: "Size guide" };

export default async function SizeGuidePage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-4xl font-black">{t(lang, "size.title")}</h1>
      <p className="mt-3 text-lg font-semibold">{t(lang, "size.intro")}</p>
      <Chart title={t(lang, "size.men")} head={[t(lang, "product.size"), t(lang, "size.chest"), "cm", t(lang, "size.note")]} rows={MEN_CHART.map((row) => [row.size, `${row.chestOrBustIn} in`, row.cm, row.note])} />
      <Chart title={t(lang, "size.women")} head={[t(lang, "product.size"), t(lang, "size.bust"), "cm", t(lang, "size.note")]} rows={WOMEN_CHART.map((row) => [row.size, `${row.chestOrBustIn} in`, row.cm, row.note])} />
      <Chart title={t(lang, "size.kids")} head={[t(lang, "product.size"), t(lang, "size.height"), t(lang, "size.note")]} rows={KIDS_CHART.map((row) => [row.size, row.height, row.note])} />
      <Chart title={t(lang, "size.infants")} head={[t(lang, "product.size"), t(lang, "size.height"), t(lang, "size.note")]} rows={INFANT_CHART.map((row) => [row.size, row.height, row.note])} />
      <p className="mt-6 font-bold">{SAREE_NOTE}</p>
      <p className="font-bold">{t(lang, "size.saree")}</p>
    </div>
  );
}

function Chart({ title, head, rows }: { title: string; head: string[]; rows: string[][] }) {
  return (
    <section className="mt-6 overflow-x-auto">
      <h2 className="text-2xl font-black">{title}</h2>
      <table className="mt-2 w-full border-collapse text-left">
        <thead>
          <tr>{head.map((cell) => <th key={cell} className="border-b-2 border-ink p-2 font-black">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>{row.map((cell) => <td key={cell} className="border-b border-line p-2 font-bold">{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
