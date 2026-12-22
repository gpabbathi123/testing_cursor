import { cookies } from "next/headers";
import { destroySession } from "@/lib/auth";
import { api, json } from "@/lib/http";

export const POST = api(async () => {
  const jar = await cookies();
  destroySession(jar.get("rb_session")?.value);
  jar.delete("rb_session");
  return json({ ok: true });
});
