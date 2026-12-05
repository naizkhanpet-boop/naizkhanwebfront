import Link from 'next/link';
import type { Listing } from '@/lib/types';
import { thumb } from '@/lib/api';
import { ANIMAL_LABELS, CATEGORY_LABELS, CONDITION_LABELS, formatAge, listingPriceLabel } from '@/lib/labels';
import PetFrame from './PetFrame';
import { CATEGORY_TONES, CategoryIcon, PinIcon } from './Icons';

export default function ListingCard({ listing }: { listing: Listing }) {
  const l = listing;
  const isPet = l.type === 'pet';
  const isAdopt = isPet && l.category === 'adopt';
  const meta = isPet
    ? [l.breed || ANIMAL_LABELS[l.animal || 'other'], formatAge(l.ageMonths), l.vaccinated ? 'Вакцинтай' : null].filter(Boolean).join(' · ')
    : l.type === 'product'
      ? [CATEGORY_LABELS.product[l.category], l.attrs?.condition ? CONDITION_LABELS[l.attrs.condition] : null, l.attrs?.delivery ? 'Хүргэлттэй' : null]
          .filter(Boolean)
          .join(' · ')
      : (l.attrs?.tags || []).slice(0, 3).join(' · ') || CATEGORY_LABELS[l.type][l.category];
  const tone = CATEGORY_TONES[l.category] || CATEGORY_TONES.other;

  return (
    <Link href={`/zar/${l.id}`} className="nz-card flex flex-col gap-2.5 p-3.5">
      <div className="relative">
        {isPet ? (
          <PetFrame frame={l.frame} src={thumb(l.cover)} alt={l.title} compact />
        ) : (
          <div className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[20px] ${tone.bg} ${tone.fg}`}>
            {l.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb(l.cover) || ''} alt={l.title} loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <CategoryIcon category={l.category} />
            )}
            <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-black text-brown-ink">
              {CATEGORY_LABELS[l.type][l.category]}
            </span>
          </div>
        )}
        {isPet && l.isPaidFrame && l.frame !== 'gold' && l.frame !== 'vip' && (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-gold-deep px-3 py-1 text-xs font-black text-white">Онцлох</span>
        )}
        {isAdopt && (
          <span className="absolute bottom-3.5 left-3.5 rounded-full bg-white px-3 py-1 text-xs font-black text-berry-dark">Үрчлүүлнэ</span>
        )}
      </div>
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-[17px] font-black leading-snug text-brown-ink">{l.title}</h3>
        <span className={`shrink-0 text-base font-black ${isAdopt ? 'text-leaf' : 'text-berry-dark'}`}>{listingPriceLabel(l)}</span>
      </div>
      {meta && <p className="line-clamp-1 text-sm font-bold text-brown-muted">{meta}</p>}
      <p className="flex items-center gap-1.5 text-sm font-bold text-brown-muted">
        <PinIcon />
        {l.district}
      </p>
    </Link>
  );
}
