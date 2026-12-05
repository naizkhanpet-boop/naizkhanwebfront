'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { PawIcon } from './Icons';

/** Нэвтрээгүй бол /nevtreh руу шилжүүлнэ */
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) {
      const qs = typeof window !== 'undefined' ? window.location.search : '';
      router.replace(`/nevtreh?next=${encodeURIComponent(pathname + qs)}`);
    }
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return (
      <div className="flex justify-center py-24">
        <PawIcon size={48} className="animate-bounce text-peach" />
      </div>
    );
  }
  return <>{children}</>;
}
