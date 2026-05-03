'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchJson } from '@/lib/api';
import {
  readCompareIds,
  toggleCompareId,
  writeCompareIds,
} from '@/lib/compare-ids';
import { notifyCompareChanged } from '@/lib/compare-ids';

type Category = {
  id: string;
  name: string;
  description: string | null;
};

type PartRow = {
  id: string;
  name: string;
  make: string;
  price: string;
  availableUnits: number;
  category: Category;
};

type PartsResponse = {
  items: PartRow[];
  total: number;
  page: number;
  pageSize: number;
};

const SORTS = [
  { value: '', label: 'Sort: name' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'name_asc', label: 'Name A–Z' },
] as const;

export default function ShopPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [parts, setParts] = useState<PartsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [categoryId, setCategoryId] = useState('');
  const [make, setMake] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<string>('');
  const [page, setPage] = useState(1);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    setCompareIds(readCompareIds());
  }, []);

  const query = useMemo(() => {
    const q = new URLSearchParams();
    if (categoryId) q.set('categoryId', categoryId);
    if (make.trim()) q.set('make', make.trim());
    if (minPrice) q.set('minPrice', minPrice);
    if (maxPrice) q.set('maxPrice', maxPrice);
    if (sort) q.set('sort', sort);
    q.set('page', String(page));
    q.set('pageSize', '12');
    return q.toString();
  }, [categoryId, make, minPrice, maxPrice, sort, page]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prt] = await Promise.all([
        fetchJson<Category[]>('/shop/categories'),
        fetchJson<PartsResponse>(`/shop/parts?${query}`),
      ]);
      setCategories(cats);
      setParts(prt);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load shop');
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  function onCompareToggle(id: string) {
    const next = toggleCompareId(id);
    setCompareIds(next);
    notifyCompareChanged();
  }

  function clearCompare() {
    writeCompareIds([]);
    setCompareIds([]);
    notifyCompareChanged();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Parts shop</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Filter by category, make, and price. Scheduling uses UTC operating hours
          from the API — pick appointment times accordingly.
        </p>
      </div>

      <section className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
            Filters
          </h2>
          <label className="block text-sm">
            <span className="text-zinc-400">Category</span>
            <select
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
              value={categoryId}
              onChange={(e) => {
                setPage(1);
                setCategoryId(e.target.value);
              }}
            >
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-zinc-400">Make contains</span>
            <input
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
              value={make}
              onChange={(e) => {
                setPage(1);
                setMake(e.target.value);
              }}
              placeholder="e.g. GearFlow"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="text-zinc-400">Min price</span>
              <input
                type="number"
                min={0}
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                value={minPrice}
                onChange={(e) => {
                  setPage(1);
                  setMinPrice(e.target.value);
                }}
              />
            </label>
            <label className="block text-sm">
              <span className="text-zinc-400">Max price</span>
              <input
                type="number"
                min={0}
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                value={maxPrice}
                onChange={(e) => {
                  setPage(1);
                  setMaxPrice(e.target.value);
                }}
              />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-zinc-400">Sort</span>
            <select
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
              value={sort}
              onChange={(e) => {
                setPage(1);
                setSort(e.target.value);
              }}
            >
              {SORTS.map((s) => (
                <option key={s.value || 'default'} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
            <p className="w-full text-xs text-zinc-500">Compare ({compareIds.length})</p>
            <Link
              href="/compare"
              className="rounded-lg bg-amber-500/90 px-3 py-2 text-xs font-medium text-zinc-950 hover:bg-amber-400"
            >
              Open compare
            </Link>
            <button
              type="button"
              className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800"
              onClick={clearCompare}
            >
              Clear
            </button>
          </div>
        </aside>

        <div>
          {error ? (
            <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          ) : null}
          {loading || !parts ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : parts.items.length === 0 ? (
            <p className="text-sm text-zinc-500">No parts match these filters.</p>
          ) : (
            <>
              <ul className="grid gap-4 sm:grid-cols-2">
                {parts.items.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/30 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-zinc-500">
                          {p.category.name}
                        </p>
                        <Link
                          href={`/parts/${p.id}`}
                          className="mt-1 block font-medium text-white hover:text-amber-200"
                        >
                          {p.name}
                        </Link>
                        <p className="mt-1 text-sm text-zinc-400">{p.make}</p>
                      </div>
                      <p className="text-lg font-semibold text-amber-200">
                        ${Number(p.price).toFixed(2)}
                      </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-500">
                      {p.availableUnits} in stock
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        href={`/book/${p.id}`}
                        className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-zinc-950 hover:bg-zinc-200"
                      >
                        Book service
                      </Link>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800">
                        <input
                          type="checkbox"
                          checked={compareIds.includes(p.id)}
                          onChange={() => onCompareToggle(p.id)}
                        />
                        Compare
                      </label>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center justify-between text-sm text-zinc-400">
                <span>
                  Page {parts.page} — {parts.total} parts
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={parts.page <= 1}
                    className="rounded-lg border border-zinc-700 px-3 py-1 disabled:opacity-40"
                    onClick={() => setPage((x) => Math.max(1, x - 1))}
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={parts.page * parts.pageSize >= parts.total}
                    className="rounded-lg border border-zinc-700 px-3 py-1 disabled:opacity-40"
                    onClick={() => setPage((x) => x + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
