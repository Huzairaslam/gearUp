'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-token';

type Category = { id: string; name: string };

type Part = {
  id: string;
  name: string;
  make: string;
  price: string;
  availableUnits: number;
  lowStockThreshold: number | null;
  categoryId: string;
};

export default function AdminPartsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [rows, setRows] = useState<Part[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [make, setMake] = useState('');
  const [price, setPrice] = useState('10');
  const [units, setUnits] = useState('5');
  const [low, setLow] = useState('2');

  const load = useCallback(async () => {
    setError(null);
    try {
      const [cats, parts] = await Promise.all([
        adminFetch<Category[]>('/admin/categories'),
        adminFetch<Part[]>('/admin/parts'),
      ]);
      setCategories(cats);
      setRows(parts);
      setCategoryId((prev) => prev || cats[0]?.id || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createPart(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminFetch('/admin/parts', {
        method: 'POST',
        body: JSON.stringify({
          categoryId,
          name,
          make,
          price: Number(price),
          availableUnits: Number(units),
          lowStockThreshold: low ? Number(low) : undefined,
        }),
      });
      setName('');
      setMake('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete part?')) return;
    try {
      await adminFetch(`/admin/parts/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Parts</h1>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <form
        onSubmit={createPart}
        className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 sm:grid-cols-2"
      >
        <label className="text-sm sm:col-span-2">
          <span className="text-zinc-400">Category</span>
          <select
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Name</span>
          <input
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Make</span>
          <input
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={make}
            onChange={(e) => setMake(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Price</span>
          <input
            type="number"
            step="0.01"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Units</span>
          <input
            type="number"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Low stock threshold</span>
          <input
            type="number"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={low}
            onChange={(e) => setLow(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950 sm:col-span-2"
        >
          Create part
        </button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/60 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Make</th>
              <th className="px-3 py-2">Price</th>
              <th className="px-3 py-2">Stock</th>
              <th className="px-3 py-2">Low</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2">{p.name}</td>
                <td className="px-3 py-2">{p.make}</td>
                <td className="px-3 py-2">${Number(p.price).toFixed(2)}</td>
                <td className="px-3 py-2">{p.availableUnits}</td>
                <td className="px-3 py-2">{p.lowStockThreshold ?? '—'}</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    className="text-red-300 hover:underline"
                    onClick={() => void remove(p.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
