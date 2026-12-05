import type { Metadata } from 'next';
import type { Listing } from '@/lib/types';
import { safeGet, thumb } from '@/lib/api';
import { listingPriceLabel } from '@/lib/labels';
import ListingDetail from '@/components/ListingDetail';
import OwnerListingFallback from '@/components/OwnerListingFallback';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await safeGet<{ listing: Listing }>(`/listings/${id}`);
  if (!data) return { title: 'Зар' };
  const l = data.listing;
  const img = thumb(l.cover, 1200);
  return {
    title: l.title,
    description: `${listingPriceLabel(l)} · ${l.district}. ${l.description.slice(0, 140)}`,
    openGraph: img ? { images: [img] } : undefined
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const data = await safeGet<{ listing: Listing }>(`/listings/${id}`);
  if (!data) return <OwnerListingFallback id={id} />;
  return <ListingDetail listing={data.listing} />;
}
