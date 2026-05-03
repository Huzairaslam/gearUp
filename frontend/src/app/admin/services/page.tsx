'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-token';

type ServiceRow = {
  id: string;
  name: string;
  totalHours: string;
  laborCharges: string;
  mechanicsRequired: number;
};

export default function AdminServicesPage() {
  const [rows, setRows] = useState<ServiceRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [hours, setHours] = useState('2');
  const [labor, setLabor] = useState('99');
  const [mechs, setMechs] = useState('1');

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await adminFetch<ServiceRow[]>('/admin/services');
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createSvc(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminFetch('/admin/services', {
        method: 'POST',
        body: JSON.stringify({
          name,
          totalHours: Number(hours),
          laborCharges: Number(labor),
          mechanicsRequired: Number(mechs),
        }),
      });
      setName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete service?')) return;
    try {
      await adminFetch(`/admin/services/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Services</h1>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <form
        onSubmit={createSvc}
        className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 sm:grid-cols-2"
      >
        <label className="text-sm sm:col-span-2">
          <span className="text-zinc-400">Name</span>
          <input
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Total hours</span>
          <input
            type="number"
            step="0.25"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-zinc-400">Labor charge</span>
          <input
            type="number"
            step="0.01"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={labor}
            onChange={(e) => setLabor(e.target.value)}
            required
          />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="text-zinc-400">Mechanics required</span>
          <input
            type="number"
            min={1}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={mechs}
            onChange={(e) => setMechs(e.target.value)}
            required
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950 sm:col-span-2"
        >
          Create service
        </button>
      </form>
      <ul className="divide-y divide-zinc-800 rounded-xl border border-zinc-800">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <div>
              <p className="font-medium">{s.name}</p>
              <p className="text-xs text-zinc-500">
                {s.totalHours}h · ${Number(s.laborCharges).toFixed(2)} · {s.mechanicsRequired}{' '}
                mechanic(s)
              </p>
            </div>
            <button
              type="button"
              className="text-red-300 hover:underline"
              onClick={() => void remove(s.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
