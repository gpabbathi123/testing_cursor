export type PinResult =
  | {
      ok: true;
      pincode: string;
      city: string;
      state: string;
      etaDays: number;
      cod: boolean;
    }
  | { ok: false; error: "format" | "unserviceable" };

const DIRECTORY: Record<string, { city: string; state: string; etaDays: number; cod: boolean }> = {
  "110": { city: "Delhi", state: "Delhi", etaDays: 3, cod: true },
  "122": { city: "Gurugram", state: "Haryana", etaDays: 3, cod: true },
  "160": { city: "Chandigarh", state: "Chandigarh", etaDays: 4, cod: true },
  "226": { city: "Lucknow", state: "Uttar Pradesh", etaDays: 4, cod: true },
  "302": { city: "Jaipur", state: "Rajasthan", etaDays: 4, cod: true },
  "380": { city: "Ahmedabad", state: "Gujarat", etaDays: 4, cod: true },
  "395": { city: "Surat", state: "Gujarat", etaDays: 4, cod: true },
  "400": { city: "Mumbai", state: "Maharashtra", etaDays: 2, cod: true },
  "411": { city: "Pune", state: "Maharashtra", etaDays: 3, cod: true },
  "452": { city: "Indore", state: "Madhya Pradesh", etaDays: 5, cod: true },
  "500": { city: "Hyderabad", state: "Telangana", etaDays: 2, cod: true },
  "560": { city: "Bengaluru", state: "Karnataka", etaDays: 3, cod: true },
  "600": { city: "Chennai", state: "Tamil Nadu", etaDays: 3, cod: true },
  "682": { city: "Kochi", state: "Kerala", etaDays: 4, cod: true },
  "700": { city: "Kolkata", state: "West Bengal", etaDays: 4, cod: true },
  "800": { city: "Patna", state: "Bihar", etaDays: 5, cod: false },
};

const EXACT: Record<string, { city: string; state: string; etaDays: number; cod: boolean }> = {
  "500034": { city: "Hyderabad", state: "Telangana", etaDays: 1, cod: true },
  "500033": { city: "Hyderabad", state: "Telangana", etaDays: 1, cod: true },
  "560001": { city: "Bengaluru", state: "Karnataka", etaDays: 2, cod: true },
  "400001": { city: "Mumbai", state: "Maharashtra", etaDays: 2, cod: true },
  "110001": { city: "New Delhi", state: "Delhi", etaDays: 2, cod: true },
  "600001": { city: "Chennai", state: "Tamil Nadu", etaDays: 2, cod: true },
  "700001": { city: "Kolkata", state: "West Bengal", etaDays: 3, cod: true },
};

export function checkPincode(raw: string): PinResult {
  const pincode = raw.trim();
  if (!/^[1-9][0-9]{5}$/.test(pincode)) return { ok: false, error: "format" };
  const hit = EXACT[pincode] ?? DIRECTORY[pincode.slice(0, 3)];
  if (!hit) return { ok: false, error: "unserviceable" };
  return { ok: true, pincode, ...hit };
}
