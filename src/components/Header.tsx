'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { CloseIcon, MenuIcon, PlusIcon } from './Icons';

const NAV = [
  { href: '/zaruud', label: 'Зарууд' },
  { href: '/urchleh', label: 'Үрчлэх' },
  { href: '/alga-bolson', label: 'Алга болсон' },
  { href: '/baraa', label: 'Бараа' },
  { href: '/uilchilgee', label: 'Үйлчилгээ' }
];

export default function Header() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="Naizkhan.shop нүүр хуудас">
          <Image src="/logo.png" alt="Naizkhan.shop" width={96} height={64} priority className="h-14 w-auto object-contain" />
        </Link>

        <nav className="hidden flex-1 flex-wrap gap-1 lg:flex" aria-label="Үндсэн цэс">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? 'page' : undefined}
              className={`rounded-full px-4 py-2.5 text-[15px] font-extrabold transition hover:text-berry ${
                isActive(n.href) ? 'bg-sand' : ''
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {ready && user ? (
            <Link href="/minii-zaruud" className="nz-btn-ghost hidden sm:inline-flex">
              {user.name.split(' ')[0]}
            </Link>
          ) : (
            <Link href="/nevtreh" className="nz-btn-ghost hidden sm:inline-flex">
              Нэвтрэх
            </Link>
          )}
          <Link href="/zar-oruulah" className="nz-btn-primary">
            <PlusIcon />
            <span className="hidden sm:inline">Зар оруулах</span>
          </Link>
          <button
            type="button"
            className="nz-btn-ghost px-3 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Цэс хаах' : 'Цэс нээх'}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t-2 border-line bg-paper px-4 pb-4 pt-2 lg:hidden" aria-label="Гар утасны цэс">
          <div className="flex flex-col gap-1">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`rounded-2xl px-4 py-3 text-base font-extrabold hover:bg-sand ${isActive(n.href) ? 'bg-sand' : ''}`}
              >
                {n.label}
              </Link>
            ))}
            <Link
              href={user ? '/minii-zaruud' : '/nevtreh'}
              onClick={() => setOpen(false)}
              className="rounded-2xl px-4 py-3 text-base font-extrabold hover:bg-sand"
            >
              {user ? 'Миний зарууд' : 'Нэвтрэх'}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}