import { api, json, readJson } from "@/lib/http";
import { checkPincode } from "@/lib/pincode";

export const POST = api(async (req) => {
  const body = await readJson(req);
  const result = checkPincode(String(body.pincode ?? ""));
  return json(result, result.ok ? 200 : 400);
});
