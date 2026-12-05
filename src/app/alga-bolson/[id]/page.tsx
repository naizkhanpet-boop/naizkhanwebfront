import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { LostFound } from '@/lib/types';
import { safeGet, thumb } from '@/lib/api';
import { ANIMAL_LABELS, formatDate } from '@/lib/labels';
import SightingPanel from '@/components/SightingPanel';
import { PawIcon, PhoneIcon, PinIcon } from '@/components/Icons';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await safeGet<{ item: LostFound }>(`/lost-found/${id}`);
  if (!d) return { title: 'Алга болсон' };
  const x = d.item;
  const title = `${x.kind === 'lost' ? 'Алга болсон' : 'Олдсон'}: ${x.petName || ANIMAL_LABELS[x.animal]} · ${x.district}`;
  return { title, description: x.description.slice(0, 150), openGraph: x.imageUrl ? { images: [thumb(x.imageUrl, 1200) || ''] } : undefined };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const d = await safeGet<{ item: LostFound }>(`/lost-found/${id}`);
  if (!d) notFound();
  const x = d.item;
  const lost = x.kind === 'lost';

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6">
      <div className="text-sm font-bold text-brown-muted">
        <Link href="/alga-bolson" className="hover:text-berry">
          Алга болсон
        </Link>{' '}
        / {x.petName || ANIMAL_LABELS[x.animal]}
      </div>

      {x.status === 'resolved' && (
        <div className="rounded-3xl bg-leaf-soft p-4 text-center text-lg font-black text-leaf">
          {lost ? 'Энэ найз гэртээ буцаж ирсэн!' : 'Эзэн нь олдсон!'}
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        <div className={`relative mx-auto aspect-square w-full max-w-[460px] overflow-hidden rounded-[32px] border-[10px] ${lost ? 'nz-lost border-berry' : 'border-leaf-mid'}`}>
          {x.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(x.imageUrl, 900) || ''} alt={x.petName || ANIMAL_LABELS[x.animal]} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-sand text-peach">
              <PawIcon size={96} />
            </div>
          )}
          <span className={`absolute inset-x-0 bottom-0 py-2 text-center text-lg font-black tracking-wide text-white ${lost ? 'bg-berry' : 'bg-leaf'}`}>
            {lost ? 'АЛГА БОЛСОН' : 'ОЛДСОН · ЭЗНЭЭ ХАЙЖ БАЙНА'}
          </span>
        </div>

        <div className="flex flex-col gap-5">
          <h1 className="text-3xl font-black text-brown sm:text-4xl">{x.petName || ANIMAL_LABELS[x.animal]}</h1>
          <dl className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-5 shadow-card">
            <div>
              <dt className="text-sm font-bold text-brown-muted">Амьтан</dt>
              <dd className="font-black">{ANIMAL_LABELS[x.animal]}</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-brown-muted">{lost ? 'Алга болсон өдөр' : 'Олдсон өдөр'}</dt>
              <dd className="font-black">{formatDate(x.eventDate)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-sm font-bold text-brown-muted">Байршил</dt>
              <dd className="flex items-center gap-1.5 font-black">
                <PinIcon /> {x.district}, {x.locationText}
              </dd>
            </div>
          </dl>
          {x.description && <p className="whitespace-pre-line font-semibold leading-relaxed">{x.description}</p>}
          {x.status === 'active' && (
            <a href={`tel:${x.contactPhone}`} className="nz-btn-primary text-lg">
              <PhoneIcon /> {x.contactPhone}
            </a>
          )}
          <SightingPanel id={x.id} ownerId={x.userId} kind={x.kind} active={x.status === 'active'} />
        </div>
      </div>
    </div>
  );
}
