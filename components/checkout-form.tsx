"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function CheckoutForm({ lang, promo }: { lang: Lang; promo?: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pinNote, setPinNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function checkPin(form: HTMLFormElement) {
    const pincode = String(new FormData(form).get("pincode") ?? "");
    const response = await fetch("/api/pincode", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pincode }),
    });
    const data = (await response.json()) as { ok?: boolean; city?: string; state?: string; etaDays?: number; cod?: boolean; error?: string };
    if (!data.ok) {
      setPinNote(t(lang, data.error === "format" ? "pin.bad" : "pin.no"));
      return;
    }
    setPinNote(`${t(lang, "pin.ok")}: ${data.city}, ${data.state}. ${data.etaDays} ${t(lang, "pin.days")}. ${data.cod ? t(lang, "pin.codYes") : t(lang, "pin.codNo")}`);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        address: form.get("address"),
        city: form.get("city"),
        state: form.get("state"),
        pincode: form.get("pincode"),
        paymentMethod: form.get("paymentMethod"),
        promoCode: form.get("promoCode"),
      }),
    });
    const data = (await response.json()) as { publicId?: string; error?: string };
    setBusy(false);
    if (!response.ok || !data.publicId) {
      setMessage(t(lang, `errors.${data.error ?? "format"}`));
      return;
    }
    router.push(`/track?id=${data.publicId}&placed=1`);
    router.refresh();
  }

  const fields = [
    ["name", "checkout.name"],
    ["email", "checkout.email"],
    ["phone", "checkout.phone"],
    ["address", "checkout.address"],
    ["city", "checkout.city"],
    ["state", "checkout.state"],
  ] as const;

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      {fields.map(([name, key]) => (
        <label key={name} className="field">
          {t(lang, key)}
          <input name={name} required autoComplete={name === "email" ? "email" : name} />
        </label>
      ))}
      <label className="field">
        {t(lang, "checkout.pin")}
        <input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" />
      </label>
      <button type="button" className="btn btn-ink" onClick={(event) => checkPin(event.currentTarget.form!)}>
        {t(lang, "checkout.check")}
      </button>
      {pinNote ? <p role="status" className="font-bold">{pinNote}</p> : null}
      <fieldset>
        <legend className="font-black">{t(lang, "checkout.pay")}</legend>
        <div className="mt-2 grid gap-2">
          {(["upi", "card", "netbanking", "cod"] as const).map((method) => (
            <label key={method} className="flex items-center gap-2 font-bold">
              <input type="radio" name="paymentMethod" value={method} required defaultChecked={method === "upi"} />
              {t(lang, method === "netbanking" ? "checkout.net" : `checkout.${method}`)}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-sm font-bold">{t(lang, "checkout.fake")}</p>
      <label className="field">
        {t(lang, "cart.promo")}
        <input name="promoCode" defaultValue={promo ?? ""} />
      </label>
      {message ? <p role="alert" className="font-extrabold text-crimson">{message}</p> : null}
      <button className="btn" disabled={busy} type="submit">
        {t(lang, "checkout.place")}
      </button>
    </form>
  );
}
