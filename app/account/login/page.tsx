import { cookies } from "next/headers";
import { LoginForm } from "@/components/login-form";
import { parseLang } from "@/lib/i18n";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const lang = parseLang((await cookies()).get("rb_lang")?.value);
  const next = typeof sp.next === "string" ? sp.next : "/account";
  return <LoginForm lang={lang} next={next} />;
}
