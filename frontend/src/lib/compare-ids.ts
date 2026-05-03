const KEY = 'gearup_compare_ids';
const MAX = 4;

export function readCompareIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string').slice(0, MAX);
  } catch {
    return [];
  }
}

export function writeCompareIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX)));
}

export function notifyCompareChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('gearup_compare'));
}

export function toggleCompareId(id: string): string[] {
  const cur = readCompareIds();
  const set = new Set(cur);
  if (set.has(id)) set.delete(id);
  else if (set.size < MAX) set.add(id);
  const next = [...set];
  writeCompareIds(next);
  return next;
}
