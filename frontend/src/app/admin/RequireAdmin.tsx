'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getAdminToken } from '@/lib/admin-token';

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = getAdminToken();
    if (!t) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname ?? '/admin')}`);
      return;
    }
    setReady(true);
  }, [router, pathname]);

  if (!ready) {
    return <p className="text-sm text-zinc-500">Checking admin session…</p>;
  }

  return <>{children}</>;
}
