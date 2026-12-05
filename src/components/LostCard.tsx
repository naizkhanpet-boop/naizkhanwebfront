import Link from 'next/link';
import type { LostFound } from '@/lib/types';
import { thumb } from '@/lib/api';
import { ANIMAL_LABELS, formatDate } from '@/lib/labels';
import { PawIcon, PinIcon } from './Icons';

export default function LostCard({ item }: { item: LostFound }) {
  const lost = item.kind === 'lost';
  return (
    <Link href={`/alga-bolson/${item.id}`} className="flex items-center gap-4 rounded-3xl bg-white p-3.5 shadow-card transition hover:-translate-y-1">
      <div className={`relative h-28 w-28 shrink-0 overflow-hidden rounded-[22px] border-[6px] ${lost ? 'nz-lost border-berry' : 'border-leaf-mid'}`}>
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(item.imageUrl, 300) || ''} alt={item.petName || ANIMAL_LABELS[item.animal]} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sand text-peach">
            <PawIcon size={36} />
          </div>
        )}
        <span className={`absolute inset-x-0 bottom-0 py-0.5 text-center text-[10px] font-black text-white ${lost ? 'bg-berry' : 'bg-leaf'}`}>
          {lost ? 'АЛГА БОЛСОН' : 'ОЛДСОН'}
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-lg font-black">{item.petName ? `${item.petName} · ${ANIMAL_LABELS[item.animal]}` : ANIMAL_LABELS[item.animal]}</span>
        <span className="flex items-center gap-1 text-sm font-bold text-brown-muted">
          <PinIcon />
          <span className="line-clamp-1">
            {item.district}, {item.locationText}
          </span>
        </span>
        <span className="text-sm font-bold text-brown-muted">
          {formatDate(item.eventDate)}-нд {lost ? 'алга болсон' : 'олдсон'}
        </span>
      </div>
    </Link>
  );
}
