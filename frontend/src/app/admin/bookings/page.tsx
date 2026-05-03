'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-token';

type BookingRow = {
  id: string;
  startAt: string;
  endAt: string;
  mechanicsAllocated: number;
  status: string;
  customerEmail: string | null;
  part: { id: string; name: string };
  service: { id: string; name: string };
};

export default function AdminBookingsPage() {
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await adminFetch<BookingRow[]>('/admin/bookings');
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Bookings</h1>
        <button
          type="button"
          className="text-sm text-amber-200 hover:underline"
          onClick={() => void load()}
        >
          Refresh
        </button>
      </div>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/60 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-3 py-2">Start (UTC)</th>
              <th className="px-3 py-2">Part</th>
              <th className="px-3 py-2">Service</th>
              <th className="px-3 py-2">Mechs</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {rows.map((b) => (
              <tr key={b.id}>
                <td className="px-3 py-2 whitespace-nowrap">{b.startAt}</td>
                <td className="px-3 py-2">{b.part.name}</td>
                <td className="px-3 py-2">{b.service.name}</td>
                <td className="px-3 py-2">{b.mechanicsAllocated}</td>
                <td className="px-3 py-2">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
