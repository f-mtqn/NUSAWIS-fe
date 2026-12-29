/**
 * Base API client & fetcher helper sesuai Panduan Integrasi NUSAWIS API.
 * - Client-side: memanggil relative path (/api/v1/...) lewat Next.js rewrites
 *   agar cookie httpOnly berjalan di origin yang sama tanpa masalah CORS/Safari.
 * - Server-side: memanggil NEXT_PUBLIC_API_URL langsung.
 */

const SERVER_API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

export interface ApiErrorPayload {
  code?: string;
  message?: string;
  details?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details: Record<string, string>;
  retryAfter: number | null;

  constructor(
    status: number,
    message: string,
    options?: {
      code?: string;
      details?: Record<string, string>;
      retryAfter?: number | null;
    }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code ?? "HTTP_ERROR";
    this.details = options?.details ?? {};
    this.retryAfter = options?.retryAfter ?? null;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

function buildUrl(endpoint: string, query?: QueryParams): string {
  const isBrowser = typeof window !== "undefined";
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const base = isBrowser ? window.location.origin : SERVER_API_BASE_URL;
  const url = new URL(`${base}${path}`);

  if (query) {
    for (const [key, rawValue] of Object.entries(query)) {
      if (rawValue === undefined || rawValue === null || rawValue === "") continue;
      const values = Array.isArray(rawValue) ? rawValue : [rawValue];
      for (const item of values) {
        if (item === undefined || item === null || item === "") continue;
        url.searchParams.append(key, String(item));
      }
    }
  }

  return isBrowser ? `${url.pathname}${url.search}` : url.toString();
}

/**
 * Di server (Server Component / Server Action) browser tidak ikut mengirim cookie, jadi
 * cookie sesi request saat ini diteruskan manual ke backend. Saat build (tanpa request)
 * cookies() melempar error → kirim tanpa cookie.
 */
async function serverCookieHeader(): Promise<Record<string, string>> {
  if (typeof window !== "undefined") return {};
  try {
    const { cookies } = await import("next/headers");
    const cookieHeader = (await cookies()).toString();
    return cookieHeader ? { Cookie: cookieHeader } : {};
  } catch {
    return {};
  }
}

export interface FetcherOptions extends RequestInit {
  query?: QueryParams;
  /** Jangan panggil global 401 handler (mis. saat cek /users/me atau login). */
  skipAuthRedirect?: boolean;
  /** Akses respons mentah, mis. membaca Set-Cookie di server. Dipanggil juga saat respons gagal. */
  onResponse?: (response: Response) => void;
}

export async function fetcher<T>(
  endpoint: string,
  options?: FetcherOptions
): Promise<T> {
  const { query, skipAuthRedirect, onResponse, headers, body, ...rest } = options ?? {};
  const url = buildUrl(endpoint, query);

  const res = await fetch(url, {
    credentials: "include",
    headers: {
      // FormData: browser menetapkan sendiri Content-Type beserta boundary-nya.
      ...(body !== undefined && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...(await serverCookieHeader()),
      ...headers,
    },
    body,
    ...rest,
  });
  onResponse?.(res);

  if (res.status === 204) {
    return null as T;
  }

  const parsed = await res.json().catch(() => null);

  if (!res.ok) {
    const errorObj = (parsed as { error?: ApiErrorPayload } | null)?.error;
    const retryAfterRaw = res.headers.get("Retry-After");
    const retryAfter = retryAfterRaw ? Number(retryAfterRaw) : null;

    let message = `HTTP error! status: ${res.status}`;
    if (errorObj?.message) {
      message = errorObj.message;
    } else if (typeof (parsed as { detail?: unknown } | null)?.detail === "string") {
      message = (parsed as { detail: string }).detail;
    } else if (Array.isArray((parsed as { detail?: unknown } | null)?.detail)) {
      message = (parsed as { detail: Array<{ msg?: string }> }).detail
        .map((item) => item.msg)
        .filter(Boolean)
        .join(", ");
    } else if (typeof (parsed as { message?: unknown } | null)?.message === "string") {
      message = (parsed as { message: string }).message;
    }

    if (
      res.status === 401 &&
      !skipAuthRedirect &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      unauthorizedHandler?.();
    }

    throw new ApiError(res.status, message, {
      code: errorObj?.code,
      details: errorObj?.details,
      retryAfter: Number.isFinite(retryAfter) ? retryAfter : null,
    });
  }

  return parsed as T;
}
