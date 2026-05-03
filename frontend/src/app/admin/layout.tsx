'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { RequireAdmin } from '@/app/admin/RequireAdmin';
import { setAdminToken } from '@/lib/admin-token';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const isLogin = path?.startsWith('/admin/login');

  if (isLogin) {
    return (
      <div className="mx-auto max-w-md py-16">{children}</div>
    );
  }

  return (
    <RequireAdmin>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-4 border-b border-zinc-800 pb-4 text-sm">
          <Link href="/admin" className="text-zinc-400 hover:text-white">
            Dashboard
          </Link>
          <Link href="/admin/categories" className="text-zinc-400 hover:text-white">
            Categories
          </Link>
          <Link href="/admin/parts" className="text-zinc-400 hover:text-white">
            Parts
          </Link>
          <Link href="/admin/services" className="text-zinc-400 hover:text-white">
            Services
          </Link>
          <Link href="/admin/hours" className="text-zinc-400 hover:text-white">
            Hours
          </Link>
          <Link href="/admin/mechanics" className="text-zinc-400 hover:text-white">
            Mechanics
          </Link>
          <Link href="/admin/bookings" className="text-zinc-400 hover:text-white">
            Bookings
          </Link>
          <Link href="/" className="text-amber-200 hover:underline">
            Shop
          </Link>
          <button
            type="button"
            className="ml-auto text-sm text-zinc-400 hover:text-white"
            onClick={() => {
              setAdminToken(null);
              window.location.href = '/admin/login';
            }}
          >
            Log out
          </button>
        </div>
        {children}
      </div>
    </RequireAdmin>
  );
}
