'use client';

import { useState } from 'react';
import type { ListingAttrs } from '@/lib/types';
import { CONDITION_LABELS, FOR_ANIMAL_LABELS, SELLER_LABELS } from '@/lib/labels';
import { CloseIcon } from './Icons';

/** Барааны нэмэлт талбар: байдал, хэнд зориулсан, худалдагч, хүргэлт, үнэ тохирно */
export function ProductAttrFields({ value, onChange }: { value: ListingAttrs; onChange: (v: ListingAttrs) => void }) {
  const set = (patch: Partial<ListingAttrs>) => onChange({ ...value, ...patch });
  return (
    <>
      <label className="nz-label">
        Байдал
        <select className="nz-input" value={value.condition || 'new'} onChange={(e) => set({ condition: e.target.value as ListingAttrs['condition'] })}>
          {Object.entries(CONDITION_LABELS).map(([id, l]) => (
            <option key={id} value={id}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="nz-label">
        Хэнд зориулсан
        <select className="nz-input" value={value.forAnimal || 'all'} onChange={(e) => set({ forAnimal: e.target.value })}>
          {Object.entries(FOR_ANIMAL_LABELS).map(([id, l]) => (
            <option key={id} value={id}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="nz-label">
        Худалдагч
        <select className="nz-input" value={value.sellerType || 'individual'} onChange={(e) => set({ sellerType: e.target.value as ListingAttrs['sellerType'] })}>
          {Object.entries(SELLER_LABELS).map(([id, l]) => (
            <option key={id} value={id}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap items-end gap-5 pb-1">
        <label className="flex items-center gap-2.5 font-extrabold">
          <input type="checkbox" className="h-5 w-5 accent-leaf" checked={!!value.delivery} onChange={(e) => set({ delivery: e.target.checked })} />
          Хүргэлттэй
        </label>
        <label className="flex items-center gap-2.5 font-extrabold">
          <input type="checkbox" className="h-5 w-5 accent-leaf" checked={!!value.negotiable} onChange={(e) => set({ negotiable: e.target.checked })} />
          Үнэ тохирно
        </label>
      </div>
    </>
  );
}

/** Үйлчилгээний нэмэлт талбар: шошго, ажлын цаг, хаяг, цаг захиалга/гэрээр/24-7 */
export function ServiceAttrFields({ value, onChange }: { value: ListingAttrs; onChange: (v: ListingAttrs) => void }) {
  const set = (patch: Partial<ListingAttrs>) => onChange({ ...value, ...patch });
  const [tag, setTag] = useState('');
  const tags = value.tags || [];
  const addTag = () => {
    const t = tag.trim().slice(0, 30);
    if (t && !tags.includes(t) && tags.length < 10) set({ tags: [...tags, t] });
    setTag('');
  };

  return (
    <>
      <div className="nz-label sm:col-span-2">
        Үзүүлэх үйлчилгээ
        <div className="flex flex-wrap items-center gap-2">
          {tags.map((t) => (
            <span key={t} className="flex items-center gap-1.5 rounded-full bg-sky-soft py-1.5 pl-3 pr-1.5 text-sm font-extrabold text-sky">
              {t}
              <button
                type="button"
                aria-label={`${t} хасах`}
                onClick={() => set({ tags: tags.filter((x) => x !== t) })}
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white"
              >
                <CloseIcon size={12} />
              </button>
            </span>
          ))}
          <label className="min-w-[180px] flex-1">
            <span className="sr-only-nz">Үйлчилгээ нэмэх</span>
            <input
              className="nz-input py-2"
              placeholder="Жишээ нь: Угаалга — Enter дарна"
              value={tag}
              maxLength={30}
              onChange={(e) => setTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addTag();
                }
              }}
              onBlur={addTag}
            />
          </label>
        </div>
      </div>
      <label className="nz-label">
        Ажлын цаг
        <input className="nz-input" maxLength={60} placeholder="Да–Ба 10:00–20:00" value={value.hours || ''} onChange={(e) => set({ hours: e.target.value })} />
      </label>
      <label className="nz-label">
        Хаяг
        <input className="nz-input" maxLength={200} placeholder="Хороо, гудамж, байр" value={value.address || ''} onChange={(e) => set({ address: e.target.value })} />
      </label>
      <div className="flex flex-wrap gap-5 sm:col-span-2">
        <label className="flex items-center gap-2.5 font-extrabold">
          <input type="checkbox" className="h-5 w-5 accent-sky" checked={!!value.byAppointment} onChange={(e) => set({ byAppointment: e.target.checked })} />
          Цаг захиалгаар
        </label>
        <label className="flex items-center gap-2.5 font-extrabold">
          <input type="checkbox" className="h-5 w-5 accent-sky" checked={!!value.homeVisit} onChange={(e) => set({ homeVisit: e.target.checked })} />
          Гэрээр очно
        </label>
        <label className="flex items-center gap-2.5 font-extrabold">
          <input type="checkbox" className="h-5 w-5 accent-sky" checked={!!value.emergency} onChange={(e) => set({ emergency: e.target.checked })} />
          Яаралтай тусламж 24/7
        </label>
      </div>
    </>
  );
}

/** Дэлгэрэнгүй хуудсанд харуулах мөрүүд */
export function attrFacts(type: string, a: ListingAttrs): [string, string][] {
  const out: [string, string][] = [];
  if (type === 'product') {
    if (a.condition) out.push(['Байдал', CONDITION_LABELS[a.condition]]);
    if (a.forAnimal) out.push(['Хэнд', FOR_ANIMAL_LABELS[a.forAnimal] || a.forAnimal]);
    if (a.sellerType) out.push(['Худалдагч', SELLER_LABELS[a.sellerType]]);
    out.push(['Хүргэлт', a.delivery ? 'Хүргэлттэй' : 'Очиж авна']);
  }
  if (type === 'service') {
    if (a.hours) out.push(['Ажлын цаг', a.hours]);
    if (a.address) out.push(['Хаяг', a.address]);
    const ways = [a.byAppointment && 'Цаг захиалгаар', a.homeVisit && 'Гэрээр очно', a.emergency && '24/7 яаралтай'].filter(Boolean);
    if (ways.length) out.push(['Нөхцөл', ways.join(', ')]);
  }
  return out;
}
