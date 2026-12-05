'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Listing } from '@/lib/types';
import ListingDetail from './ListingDetail';
import { PawIcon } from './Icons';

/** Нийтэд харагдахгүй (төлбөр хүлээж буй г.м.) зарыг эзэнд нь харуулна */
export default function OwnerListingFallback({ id }: { id: string }) {
  const { token, ready } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      setFailed(true);
      return;
    }
    api<{ listing: Listing }>(`/listings/${id}`, { token })
      .then((d) => setListing(d.listing))
      .catch(() => setFailed(true));
  }, [id, token, ready]);

  if (listing) return <ListingDetail listing={listing} />;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
      <PawIcon size={64} className="text-peach" />
      <h1 className="text-2xl font-black text-brown">{failed ? 'Зар олдсонгүй' : 'Ачаалж байна...'}</h1>
      {failed && (
        <>
          <p className="font-bold text-brown-muted">Энэ зар устгагдсан эсвэл хугацаа нь дууссан байж магадгүй.</p>
          <Link href="/zaruud" className="nz-btn-primary">
            Бусад зарыг үзэх
          </Link>
        </>
      )}
    </div>
  );
}
