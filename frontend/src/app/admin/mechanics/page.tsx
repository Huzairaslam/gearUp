'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-token';

type Mech = {
  id: string;
  totalMechanicsCount: number;
  availabilityStatus: string;
};

export default function AdminMechanicsPage() {
  const [row, setRow] = useState<Mech | null>(null);
  const [count, setCount] = useState('3');
  const [status, setStatus] = useState('AVAILABLE');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await adminFetch<Mech>('/admin/mechanic-settings');
      setRow(data);
      setCount(String(data.totalMechanicsCount));
      setStatus(data.availabilityStatus);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminFetch('/admin/mechanic-settings', {
        method: 'PATCH',
        body: JSON.stringify({
          totalMechanicsCount: Number(count),
          availabilityStatus: status,
        }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Mechanic pool</h1>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {row ? (
        <form
          onSubmit={save}
          className="max-w-md space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
        >
          <label className="block text-sm">
            <span className="text-zinc-400">Total mechanics</span>
            <input
              type="number"
              min={1}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="text-zinc-400">Availability</span>
            <select
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="UNAVAILABLE">UNAVAILABLE</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950"
          >
            Save
          </button>
        </form>
      ) : (
        <p className="text-sm text-zinc-500">Loading…</p>
      )}
    </div>
  );
}
