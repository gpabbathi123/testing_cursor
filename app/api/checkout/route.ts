import { api, json, readJson } from "@/lib/http";
import { OrderError, createOrder } from "@/lib/orders";
import { ensureOwnerKey, getUser } from "@/lib/session";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const user = await getUser();
  try {
    const order = createOrder({
      ownerKey: await ensureOwnerKey(),
      userId: user?.id ?? null,
      email: String(body.email ?? ""),
      name: String(body.name ?? ""),
      phone: String(body.phone ?? ""),
      address: String(body.address ?? ""),
      city: String(body.city ?? ""),
      state: String(body.state ?? ""),
      pincode: String(body.pincode ?? ""),
      paymentMethod: String(body.paymentMethod ?? ""),
      promoCode: body.promoCode ? String(body.promoCode) : undefined,
    });
    return json({ publicId: order.publicId, totalPaise: order.totalPaise });
  } catch (error) {
    if (error instanceof OrderError) return json({ error: error.code }, 400);
    throw error;
  }
});
