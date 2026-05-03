'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-token';

type Category = {
  id: string;
  name: string;
  description: string | null;
  status: string;
};

export default function AdminCategoriesPage() {
  const [rows, setRows] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await adminFetch<Category[]>('/admin/categories');
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createCat(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, description: description || undefined }),
      });
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete category?')) return;
    try {
      await adminFetch(`/admin/categories/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Categories</h1>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <form
        onSubmit={createCat}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
      >
        <label className="text-sm">
          <span className="text-zinc-400">Name</span>
          <input
            className="mt-1 block rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Description</span>
          <input
            className="mt-1 block rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950"
        >
          Create
        </button>
      </form>
      <ul className="divide-y divide-zinc-800 rounded-xl border border-zinc-800">
        {rows.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-xs text-zinc-500">{c.status}</p>
            </div>
            <button
              type="button"
              className="text-red-300 hover:underline"
              onClick={() => void remove(c.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
