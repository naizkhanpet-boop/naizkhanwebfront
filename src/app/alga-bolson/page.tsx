import type { Metadata } from 'next';
import Link from 'next/link';
import type { LostFound, Paged } from '@/lib/types';
import { safeGet } from '@/lib/api';
import { ANIMAL_LABELS } from '@/lib/labels';
import LostCard from '@/components/LostCard';
import Pagination from '@/components/Pagination';
import { PawIcon } from '@/components/Icons';

export const metadata: Metadata = { title: 'Алга болсон найзууд' };
export const dynamic = 'force-dynamic';

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SP }) {
  const raw = await searchParams;
  const params: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(raw)) params[k] = Array.isArray(v) ? v[0] : v;

  const qs = new URLSearchParams();
  for (const k of ['kind', 'animal', 'district', 'page']) if (params[k]) qs.set(k, params[k] as string);
  const data = await safeGet<Paged<LostFound>>(`/lost-found?${qs.toString()}`);

  const tab = (kind?: string) => {
    const sp = new URLSearchParams();
    if (kind) sp.set('kind', kind);
    if (params.animal) sp.set('animal', params.animal);
    const s = sp.toString();
    return s ? `/alga-bolson?${s}` : '/alga-bolson';
  };
  const animalHref = (a?: string) => {
    const sp = new URLSearchParams();
    if (params.kind) sp.set('kind', params.kind);
    if (a) sp.set('animal', a);
    const s = sp.toString();
    return s ? `/alga-bolson?${s}` : '/alga-bolson';
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6">
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-[30px] bg-coral-pale p-7 sm:p-8">
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className="text-3xl font-black text-brown sm:text-4xl">Алга болсон найзууд</h1>
          <p className="font-bold text-brown-muted">
            Харсан бол &quot;Би харсан&quot; товч дарж эзэнд нь мэдэгдээрэй. Алга болсон болон олдсон зар үргэлж үнэгүй.
          </p>
        </div>
        <Link href="/alga-bolson/shine" className="nz-btn-primary">
          Зар оруулах
        </Link>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href={tab()} className={`nz-chip ${!params.kind ? 'nz-chip-active' : ''}`}>
          Бүгд
        </Link>
        <Link href={tab('lost')} className={`nz-chip ${params.kind === 'lost' ? 'nz-chip-active' : ''}`}>
          Алга болсон
        </Link>
        <Link href={tab('found')} className={`nz-chip ${params.kind === 'found' ? 'nz-chip-active' : ''}`}>
          Олдсон, эзнээ хайж буй
        </Link>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={animalHref()} className={`nz-chip ${!params.animal ? 'nz-chip-active' : ''}`}>
          Бүх амьтан
        </Link>
        {Object.entries(ANIMAL_LABELS).map(([id, label]) => (
          <Link key={id} href={animalHref(id)} className={`nz-chip ${params.animal === id ? 'nz-chip-active' : ''}`}>
            {label}
          </Link>
        ))}
      </div>

      {data && data.items.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((x) => (
            <LostCard key={x.id} item={x} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-[26px] bg-white px-6 py-14 text-center">
          <PawIcon size={56} className="text-peach" />
          <p className="text-xl font-black text-brown">{data ? 'Одоогоор зар алга' : 'Сервертэй холбогдож чадсангүй'}</p>
        </div>
      )}

      {data && <Pagination page={data.page} pages={data.pages} basePath="/alga-bolson" params={params} />}
    </div>
  );
}
