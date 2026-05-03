'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api';
import {
  readCompareIds,
  notifyCompareChanged,
  writeCompareIds,
} from '@/lib/compare-ids';

type PartDetail = {
  id: string;
  name: string;
  make: string;
  price: string;
  availableUnits: number;
};

export default function ComparePage() {
  const [ids, setIds] = useState<string[]>([]);
  const [parts, setParts] = useState<PartDetail[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIds(readCompareIds());
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (ids.length === 0) {
        setParts([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const rows = await Promise.all(
          ids.map((id) =>
            fetchJson<PartDetail>(`/shop/parts/${id}`).catch(() => null),
          ),
        );
        if (!cancelled) {
          setParts(rows.filter((p): p is PartDetail => p != null));
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load parts');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (loading && ids.length > 0) {
    return <p className="text-sm text-zinc-500">Loading comparison…</p>;
  }

  if (ids.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Compare parts</h1>
        <p className="text-zinc-400">
          No parts selected. Use checkboxes on the shop or “Add to compare” on a part page.
        </p>
        <Link href="/" className="text-amber-200 hover:underline">
          Browse shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Compare parts</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Side-by-side price, make, and availability.
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-900"
          onClick={() => {
            writeCompareIds([]);
            setIds([]);
            setParts([]);
            notifyCompareChanged();
          }}
        >
          Clear all
        </button>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full divide-y divide-zinc-800 text-sm">
          <thead className="bg-zinc-900/60">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Part</th>
              {parts.map((p) => (
                <th key={p.id} className="px-4 py-3 text-left font-medium text-white">
                  <Link href={`/parts/${p.id}`} className="hover:text-amber-200">
                    {p.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
            <tr>
              <td className="px-4 py-3 text-zinc-500">Price</td>
              {parts.map((p) => (
                <td key={p.id} className="px-4 py-3 font-medium text-amber-100">
                  ${Number(p.price).toFixed(2)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-zinc-500">Make</td>
              {parts.map((p) => (
                <td key={p.id} className="px-4 py-3">
                  {p.make}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-zinc-500">Availability</td>
              {parts.map((p) => (
                <td key={p.id} className="px-4 py-3">
                  {p.availableUnits > 0 ? (
                    <span className="text-emerald-300">{p.availableUnits} in stock</span>
                  ) : (
                    <span className="text-red-300">Out of stock</span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-zinc-500">Actions</td>
              {parts.map((p) => (
                <td key={p.id} className="px-4 py-3">
                  <Link
                    href={`/book/${p.id}`}
                    className="text-amber-200 hover:underline"
                  >
                    Book
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
