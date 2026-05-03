'use client';

import { useEffect, useState } from 'react';
import {
  readCompareIds,
  toggleCompareId,
  notifyCompareChanged,
} from '@/lib/compare-ids';

export function CompareToggle({ partId }: { partId: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(readCompareIds().includes(partId));
  }, [partId]);

  return (
    <button
      type="button"
      className={`rounded-2xl border px-4 py-2 text-sm transition ${
        on
          ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400/95'
          : 'border-slate-700 bg-slate-950 text-slate-100 hover:bg-slate-900'
      }`}
      onClick={() => {
        const next = toggleCompareId(partId);
        setOn(next.includes(partId));
        notifyCompareChanged();
      }}
    >
      {on ? 'Remove from compare' : 'Add to compare'}
    </button>
  );
}
