export class HttpError extends Error {
  status: number;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
  }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function assertOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) throw new HttpError(403, "forbidden");
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new HttpError(403, "forbidden");
  }
  if (url.host !== host) throw new HttpError(403, "forbidden");
}

const DROPPED = ["cardNumber", "cvv", "cvc", "pan", "upiId", "otp", "accountNumber"];

export async function readJson(req: Request) {
  const text = await req.text();
  if (text.length > 20_000) throw new HttpError(413, "format");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new HttpError(400, "format");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "format");
  const record = { ...(data as Record<string, unknown>) };
  for (const key of DROPPED) delete record[key];
  return record;
}

export function api(handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") assertOrigin(req);
      return await handler(req);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      console.error(error);
      return json({ error: "format" }, 500);
    }
  };
}

export function safeNext(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}
