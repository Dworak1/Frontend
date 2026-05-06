import ky, { type KyInstance, HTTPError } from "ky";
import { SESSION_COOKIE_NAME } from "@/lib/utils/cluster";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Envelope<T> =
  | { success: true; data: T; [key: string]: unknown }
  | { success: false; error: { code: string; message: string; details?: unknown } };

async function unwrap<T>(promise: Promise<Response>): Promise<T> {
  let res: Response;
  try {
    res = await promise;
  } catch (err) {
    if (err instanceof HTTPError) {
      const body = (await err.response.json().catch(() => null)) as Envelope<T> | null;
      if (body && body.success === false) {
        throw new ApiError(body.error.message, body.error.code, err.response.status, body.error.details);
      }
      throw new ApiError(err.message, "HTTP_ERROR", err.response.status);
    }
    throw err;
  }
  const body = (await res.json()) as Envelope<T>;
  if (!body.success) {
    throw new ApiError(body.error.message, body.error.code, res.status, body.error.details);
  }
  return body.data;
}

/**
 * Returns the raw envelope for endpoints that include sibling fields
 * alongside `data` (e.g. feed returns nextCursor, hasMore, breakingNews).
 */
async function unwrapRaw<T>(promise: Promise<Response>): Promise<T> {
  const res = await promise;
  const body = (await res.json()) as Envelope<unknown>;
  if (!body.success) {
    throw new ApiError(body.error.message, body.error.code, res.status, body.error.details);
  }
  return body as unknown as T;
}

function buildClient(token?: string): KyInstance {
  return ky.create({
    prefixUrl: `${API_URL}/api/v1`,
    timeout: 15_000,
    retry: { limit: 1, methods: ["get"] },
    hooks: {
      beforeRequest: [
        (request) => {
          if (token) request.headers.set("Authorization", `Bearer ${token}`);
        },
      ],
    },
  });
}

/** Browser-side client. Reads JWT from a non-httpOnly mirror cookie if present. */
export function browserApi(): KyInstance {
  if (typeof document === "undefined") return buildClient();
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}_pub=`));
  const token = match?.split("=")[1];
  return buildClient(token ? decodeURIComponent(token) : undefined);
}

/** Server-side client. Reads JWT from the httpOnly session cookie. */
export async function serverApi(): Promise<KyInstance> {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return buildClient(token);
}

export { unwrap, unwrapRaw };
