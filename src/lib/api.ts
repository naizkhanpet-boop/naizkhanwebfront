export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  field?: string;
  constructor(status: number, message: string, field?: string) {
    super(message);
    this.status = status;
    this.field = field;
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
}

/** Client болон server аль алинд ажиллана */
export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const res = await fetch(`${API_URL}/api${path}`, {
    method: opts.method || 'GET',
    headers: {
      ...(opts.body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {})
    },
    body: opts.body ? (isForm ? (opts.body as FormData) : JSON.stringify(opts.body)) : undefined,
    cache: 'no-store'
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* хоосон хариу */
  }
  if (!res.ok) {
    const d = (data || {}) as { error?: string; field?: string };
    throw new ApiError(res.status, d.error || 'Алдаа гарлаа. Дахин оролдоно уу.', d.field);
  }
  return data as T;
}

/** Server component-д: алдаа гарвал null буцаана (API унтарсан үед хуудас эвдрэхгүй) */
export async function safeGet<T>(path: string): Promise<T | null> {
  try {
    return await api<T>(path);
  } catch {
    return null;
  }
}

/** Cloudinary зургийг жижигрүүлж авах */
export function thumb(url: string | null | undefined, size = 600): string | null {
  if (!url) return null;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/c_fill,g_auto,w_${size},h_${size},q_auto,f_auto/`);
}
