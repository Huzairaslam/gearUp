'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchJson } from '@/lib/api';

type PartDetail = {
  id: string;
  name: string;
  make: string;
  price: string;
  availableUnits: number;
};

type ServiceRow = {
  id: string;
  name: string;
  totalHours: string;
  laborCharges: string;
  mechanicsRequired: number;
};

type SlotsResponse = { slots: string[] };

export default function BookPage() {
  const params = useParams<{ partId: string }>();
  const partId = params.partId;

  const [part, setPart] = useState<PartDetail | null>(null);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [serviceId, setServiceId] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [slot, setSlot] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const range = useMemo(() => {
    const from = new Date();
    from.setUTCMinutes(0, 0, 0);
    const to = new Date(from.getTime() + 14 * 86400_000);
    return { from: from.toISOString(), to: to.toISOString() };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [p, s] = await Promise.all([
          fetchJson<PartDetail>(`/shop/parts/${partId}`),
          fetchJson<ServiceRow[]>('/shop/services'),
        ]);
        if (!cancelled) {
          setPart(p);
          setServices(s);
          if (s[0]) setServiceId(s[0].id);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [partId]);

  const loadSlots = useCallback(async () => {
    if (!serviceId) return;
    setError(null);
    try {
      const q = new URLSearchParams({
        partId,
        serviceId,
        from: range.from,
        to: range.to,
        limit: '80',
      });
      const res = await fetchJson<SlotsResponse>(`/availability/slots?${q}`);
      setSlots(res.slots);
      setSlot(res.slots[0] ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load slots');
      setSlots([]);
    }
  }, [partId, serviceId, range.from, range.to]);

  useEffect(() => {
    if (!serviceId || !part) return;
    void loadSlots();
  }, [serviceId, part, loadSlots]);

  async function submit() {
    if (!slot || !serviceId) return;
    setBooking(true);
    setDone(null);
    setError(null);
    try {
      const bookingRow = await fetchJson<{ id: string }>('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          partId,
          serviceId,
          startAt: slot,
          customerEmail: email.trim() || undefined,
        }),
      });
      setDone(`Booking confirmed (${bookingRow.id}). Inventory was decremented.`);
      const p = await fetchJson<PartDetail>(`/shop/parts/${partId}`);
      setPart(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Booking failed');
    } finally {
      setBooking(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading…</p>;
  }

  if (!part) {
    return (
      <p className="text-red-300">
        Part not available.{' '}
        <Link href="/" className="text-amber-200 underline">
          Shop
        </Link>
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Book service</h1>
        <p className="mt-2 text-sm text-zinc-400">{part.name}</p>
        <p className="text-xs text-zinc-500">{part.availableUnits} units left after booking.</p>
      </div>

      <label className="block text-sm">
        <span className="text-zinc-400">Service</span>
        <select
          className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
        >
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — {s.totalHours}h — ${Number(s.laborCharges).toFixed(2)} labor —{' '}
              {s.mechanicsRequired} mechanic(s)
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        <span className="text-zinc-400">Start time (UTC, 30-minute slots)</span>
        <select
          className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
        >
          {slots.length === 0 ? (
            <option value="">No slots — adjust hours or mechanics</option>
          ) : (
            slots.map((s) => (
              <option key={s} value={s}>
                {new Date(s).toISOString()}
              </option>
            ))
          )}
        </select>
      </label>

      <label className="block text-sm">
        <span className="text-zinc-400">Email (optional)</span>
        <input
          type="email"
          className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </label>

      {error ? (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      {done ? (
        <p className="rounded-lg border border-emerald-900/60 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-100">
          {done}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={booking || !slot || part.availableUnits < 1}
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950 disabled:opacity-40"
          onClick={() => void submit()}
        >
          {booking ? 'Booking…' : 'Confirm booking'}
        </button>
        <button
          type="button"
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900"
          onClick={() => void loadSlots()}
        >
          Refresh slots
        </button>
        <Link href={`/parts/${partId}`} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm">
          Part detail
        </Link>
      </div>
    </div>
  );
}
