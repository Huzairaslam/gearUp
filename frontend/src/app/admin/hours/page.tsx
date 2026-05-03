'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-token';

type HoursRow = {
  id: string;
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  breakStart: string | null;
  breakEnd: string | null;
  isClosed: boolean;
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AdminHoursPage() {
  const [rows, setRows] = useState<HoursRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await adminFetch<HoursRow[]>('/admin/operating-hours');
      setRows(data.sort((a, b) => a.dayOfWeek - b.dayOfWeek));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(row: HoursRow, patch: Partial<HoursRow>) {
    try {
      await adminFetch('/admin/operating-hours', {
        method: 'PUT',
        body: JSON.stringify({
          dayOfWeek: row.dayOfWeek,
          isClosed: patch.isClosed ?? row.isClosed,
          openTime: patch.openTime ?? row.openTime,
          closeTime: patch.closeTime ?? row.closeTime,
          breakStart: patch.breakStart ?? row.breakStart,
          breakEnd: patch.breakEnd ?? row.breakEnd,
        }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Operating hours (UTC)</h1>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/60 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-3 py-2">Day</th>
              <th className="px-3 py-2">Closed</th>
              <th className="px-3 py-2">Open</th>
              <th className="px-3 py-2">Close</th>
              <th className="px-3 py-2">Break</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {rows.map((r) => (
              <HoursEditorRow key={r.id} row={r} label={DAYS[r.dayOfWeek] ?? r.dayOfWeek} onSave={save} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HoursEditorRow({
  row,
  label,
  onSave,
}: {
  row: HoursRow;
  label: string;
  onSave: (row: HoursRow, patch: Partial<HoursRow>) => void;
}) {
  const [closed, setClosed] = useState(row.isClosed);
  const [open, setOpen] = useState(row.openTime ?? '09:00');
  const [close, setClose] = useState(row.closeTime ?? '17:00');
  const [b0, setB0] = useState(row.breakStart ?? '12:00');
  const [b1, setB1] = useState(row.breakEnd ?? '13:00');

  return (
    <tr>
      <td className="px-3 py-2">{label}</td>
      <td className="px-3 py-2">
        <input type="checkbox" checked={closed} onChange={(e) => setClosed(e.target.checked)} />
      </td>
      <td className="px-3 py-2">
        <input
          className="w-24 rounded border border-zinc-700 bg-zinc-950 px-2 py-1"
          value={open}
          onChange={(e) => setOpen(e.target.value)}
          disabled={closed}
        />
      </td>
      <td className="px-3 py-2">
        <input
          className="w-24 rounded border border-zinc-700 bg-zinc-950 px-2 py-1"
          value={close}
          onChange={(e) => setClose(e.target.value)}
          disabled={closed}
        />
      </td>
      <td className="px-3 py-2">
        <div className="flex gap-1">
          <input
            className="w-20 rounded border border-zinc-700 bg-zinc-950 px-2 py-1"
            value={b0}
            onChange={(e) => setB0(e.target.value)}
            disabled={closed}
          />
          <input
            className="w-20 rounded border border-zinc-700 bg-zinc-950 px-2 py-1"
            value={b1}
            onChange={(e) => setB1(e.target.value)}
            disabled={closed}
          />
        </div>
      </td>
      <td className="px-3 py-2">
        <button
          type="button"
          className="text-amber-200 hover:underline"
          onClick={() =>
            onSave(row, {
              isClosed: closed,
              openTime: closed ? null : open,
              closeTime: closed ? null : close,
              breakStart: closed ? null : b0,
              breakEnd: closed ? null : b1,
            })
          }
        >
          Save
        </button>
      </td>
    </tr>
  );
}
