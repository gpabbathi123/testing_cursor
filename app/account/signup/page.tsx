import { cookies } from "next/headers";
import { SignupForm } from "@/components/signup-form";
import { parseLang } from "@/lib/i18n";

export const metadata = { title: "Sign up" };

export default async function SignupPage() {
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  return <SignupForm lang={lang} />;
}
