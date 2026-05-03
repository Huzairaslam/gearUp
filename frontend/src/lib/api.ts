export function apiUrl(path: string): string {
  const base =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
  const normalized = base.replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${normalized}${p}`;
}

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}
