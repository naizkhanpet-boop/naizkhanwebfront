'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { ListingType } from '@/lib/types';
import { ANIMAL_LABELS, CATEGORY_LABELS } from '@/lib/labels';
import { DISTRICTS } from '@/lib/constants';

export default function FilterBar({ type }: { type: ListingType }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [minPrice, setMinPrice] = useState(sp.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(sp.get('maxPrice') || '');
  const [q, setQ] = useState(sp.get('q') || '');

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete('page');
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const category = sp.get('category') || '';
  const animal = sp.get('animal') || '';
  const categories = CATEGORY_LABELS[type];

  return (
    <aside className="flex w-full flex-col gap-5 rounded-[26px] bg-white p-5 shadow-card lg:sticky lg:top-24 lg:max-w-[290px]">
      <h2 className="text-xl font-black text-brown">Шүүлтүүр</h2>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          set({ q: q.trim() || null });
        }}
      >
        <label className="flex-1">
          <span className="sr-only-nz">Хайх</span>
          <input className="nz-input" placeholder={type === 'pet' ? 'Үүлдэр, нэр...' : 'Хайх...'} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button type="submit" className="nz-btn-dark px-4">
          Хайх
        </button>
      </form>

      <div className="flex flex-col gap-2.5">
        <span className="text-[15px] font-black">{type === 'pet' ? 'Зарын төрөл' : 'Ангилал'}</span>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => set({ category: null })} className={`nz-chip ${!category ? 'nz-chip-active' : ''}`}>
            Бүгд
          </button>
          {Object.entries(categories).map(([id, label]) => (
            <button key={id} type="button" onClick={() => set({ category: id })} className={`nz-chip ${category === id ? 'nz-chip-active' : ''}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {type === 'pet' && (
        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-black">Амьтан</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => set({ animal: null })} className={`nz-chip ${!animal ? 'nz-chip-active' : ''}`}>
              Бүгд
            </button>
            {Object.entries(ANIMAL_LABELS).map(([id, label]) => (
              <button key={id} type="button" onClick={() => set({ animal: id })} className={`nz-chip ${animal === id ? 'nz-chip-active' : ''}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <label className="nz-label">
        Дүүрэг
        <select className="nz-input" value={sp.get('district') || ''} onChange={(e) => set({ district: e.target.value || null })}>
          <option value="">Бүх дүүрэг</option>
          {DISTRICTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </label>

      {category !== 'adopt' && (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            set({ minPrice: minPrice || null, maxPrice: maxPrice || null });
          }}
        >
          <span className="text-[15px] font-black">Үнэ (₮)</span>
          <div className="flex gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only-nz">Доод үнэ</span>
              <input className="nz-input" inputMode="numeric" placeholder="Доод" value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ''))} />
            </label>
            <label className="min-w-0 flex-1">
              <span className="sr-only-nz">Дээд үнэ</span>
              <input className="nz-input" inputMode="numeric" placeholder="Дээд" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ''))} />
            </label>
          </div>
          <button type="submit" className="nz-btn-ghost">
            Үнээр шүүх
          </button>
        </form>
      )}

      {type === 'pet' && (
        <div className="flex flex-col gap-2.5">
          <label className="flex items-center gap-2.5 text-[15px] font-extrabold">
            <input
              type="checkbox"
              className="h-5 w-5 accent-berry"
              checked={sp.get('vaccinated') === '1'}
              onChange={(e) => set({ vaccinated: e.target.checked ? '1' : null })}
            />
            Вакцинтай
          </label>
          <label className="flex items-center gap-2.5 text-[15px] font-extrabold">
            <input
              type="checkbox"
              className="h-5 w-5 accent-berry"
              checked={sp.get('documents') === '1'}
              onChange={(e) => set({ documents: e.target.checked ? '1' : null })}
            />
            Бичиг баримттай
          </label>
        </div>
      )}

      {type === 'product' && (
        <label className="flex items-center gap-2.5 text-[15px] font-extrabold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-berry"
            checked={sp.get('delivery') === '1'}
            onChange={(e) => set({ delivery: e.target.checked ? '1' : null })}
          />
          Хүргэлттэй
        </label>
      )}

      {sp.toString() && (
        <button type="button" onClick={() => router.push(pathname)} className="text-sm font-black text-berry-dark underline">
          Шүүлтүүр цэвэрлэх
        </button>
      )}
    </aside>
  );
}

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-[15px] font-extrabold">
      Эрэмбэ
      <select
        className="rounded-full border-2 border-line bg-white px-4 py-2 font-bold"
        value={sp.get('sort') || ''}
        onChange={(e) => {
          const next = new URLSearchParams(sp.toString());
          if (e.target.value) next.set('sort', e.target.value);
          else next.delete('sort');
          next.delete('page');
          router.push(`${pathname}?${next.toString()}`, { scroll: false });
        }}
      >
        <option value="">Онцлох эхэндээ</option>
        <option value="price_asc">Үнэ өсөхөөр</option>
        <option value="price_desc">Үнэ буурахаар</option>
      </select>
    </label>
  );
}
