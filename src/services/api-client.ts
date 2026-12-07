import type { ApiErrorBody } from "./api-types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly traceId?: string;
  readonly details?: Record<string, string[]>;

  constructor(status: number, body: Partial<ApiErrorBody>, fallback: string) {
    super(body.message || fallback);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code || "HTTP_ERROR";
    this.traceId = body.traceId;
    this.details = body.details;
  }
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const publicWritePaths = new Set(["/auth/login", "/auth/forgot-password", "/auth/reset-password", "/auth/accept-invitation"]);
const csrfCookieName = import.meta.env.VITE_CSRF_COOKIE_NAME ||
  (window.location.protocol === "https:" ? "__Host-educore.csrf" : "educore.csrf");

function readCookie(name: string): string | undefined {
  const prefix = `${encodeURIComponent(name)}=`;
  const item = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return item ? decodeURIComponent(item.slice(prefix.length)) : undefined;
}

async function primeCsrfCookie(): Promise<void> {
  const response = await fetch(`${baseUrl}/auth/csrf`, { method: "GET", credentials: "include" });
  if (!response.ok) throw new ApiError(response.status, {}, "تعذر تجهيز جلسة الاتصال الآمنة.");
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || "GET").toUpperCase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (unsafeMethods.has(method) && !publicWritePaths.has(normalizedPath)) {
    if (!readCookie(csrfCookieName)) await primeCsrfCookie();
    const csrf = readCookie(csrfCookieName);
    if (csrf) headers.set("X-CSRF-Token", csrf);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${normalizedPath}`, {
      ...init,
      method,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(0, { code: "NETWORK_ERROR" }, "تعذر الاتصال بالخادم. راجع عنوان الـAPI وحالة تشغيل الباك إند.");
  }

  if (!response.ok) {
    let body: Partial<ApiErrorBody> = {};
    try { body = await response.json() as ApiErrorBody; } catch { /* response may be empty */ }
    throw new ApiError(response.status, body, `فشل الطلب (${response.status}).`);
  }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

export function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}

export function queryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const result = params.toString();
  return result ? `?${result}` : "";
}

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

export async function apiDownload(path: string): Promise<Blob> {
  const response = await fetch(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`, {
    credentials: "include", headers: { Accept: "application/octet-stream" },
  });
  if (!response.ok) {
    let body: Partial<ApiErrorBody> = {};
    try { body = await response.json() as ApiErrorBody; } catch { /* response may be empty */ }
    throw new ApiError(response.status, body, `فشل تنزيل الملف (${response.status}).`);
  }
  return response.blob();
}
