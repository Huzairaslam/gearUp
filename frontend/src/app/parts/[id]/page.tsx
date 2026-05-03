import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CompareToggle } from '@/app/parts/[id]/CompareToggle';
import { fetchJson } from '@/lib/api';

type PartDetail = {
  id: string;
  name: string;
  make: string;
  price: string;
  availableUnits: number;
  category: { id: string; name: string; description: string | null };
};

export default async function PartDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let part: PartDetail;
  try {
    part = await fetchJson<PartDetail>(`/shop/parts/${id}`);
  } catch {
    notFound();
  }

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <p className="text-xs uppercase tracking-wide text-zinc-500">
        {part.category.name}
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">{part.name}</h1>
      <p className="text-zinc-400">{part.make}</p>
      <div className="flex flex-wrap items-end gap-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
        <div>
          <p className="text-xs text-zinc-500">Price</p>
          <p className="text-2xl font-semibold text-amber-200">
            ${Number(part.price).toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Availability</p>
          <p className="text-lg font-medium">
            {part.availableUnits > 0 ? (
              <span className="text-emerald-300">{part.availableUnits} in stock</span>
            ) : (
              <span className="text-red-300">Out of stock</span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/book/${part.id}`}
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
        >
          Book with service
        </Link>
        <CompareToggle partId={part.id} />
        <Link href="/" className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900">
          Back to shop
        </Link>
      </div>
    </article>
  );
}
