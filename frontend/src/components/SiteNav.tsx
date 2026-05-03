'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readCompareIds } from '@/lib/compare-ids';

export function SiteNav() {
  const [compareCount, setCompareCount] = useState(0);

  useEffect(() => {
    setCompareCount(readCompareIds().length);
    const onStorage = () => setCompareCount(readCompareIds().length);
    window.addEventListener('storage', onStorage);
    window.addEventListener('gearup_compare', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('gearup_compare', onStorage);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-2xl font-bold tracking-tight text-white">
          gearUp
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <Link href="/" className="rounded-full px-3 py-2 transition hover:bg-slate-800 hover:text-white">
            Shop
          </Link>
          <Link href="/compare" className="relative rounded-full px-3 py-2 transition hover:bg-slate-800 hover:text-white">
            Compare
            {compareCount > 0 ? (
              <span className="absolute -right-2 top-1/2 -translate-y-1/2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-950">
                {compareCount}
              </span>
            ) : null}
          </Link>
          <Link href="/admin" className="rounded-full px-3 py-2 transition hover:bg-slate-800 hover:text-white">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
