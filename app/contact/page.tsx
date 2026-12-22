import { cookies } from "next/headers";
import { ContactForm } from "@/components/contact-form";
import { parseLang } from "@/lib/i18n";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  return <ContactForm lang={lang} />;
}
