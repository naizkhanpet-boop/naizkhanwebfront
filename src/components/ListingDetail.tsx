'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Listing } from '@/lib/types';
import { thumb } from '@/lib/api';
import { ANIMAL_LABELS, CATEGORY_LABELS, STATUS_LABELS, formatAge, formatDate, listingPriceLabel } from '@/lib/labels';
import PetFrame from './PetFrame';
import PhoneConsentModal, { hasPhoneConsent } from './PhoneConsentModal';
import { attrFacts } from './AttrFields';
import { CATEGORY_TONES, CategoryIcon, CheckIcon, EyeIcon, PhoneIcon, PinIcon } from './Icons';

export default function ListingDetail({ listing }: { listing: Listing }) {
  const l = listing;
  const images = l.images || [];
  const [active, setActive] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const current = images[active]?.url || l.cover;
  const isPet = l.type === 'pet';
  const isAdopt = isPet && l.category === 'adopt';

  const facts: [string, string | null][] = isPet
    ? [
        ['Амьтан', ANIMAL_LABELS[l.animal || 'other']],
        ['Үүлдэр', l.breed],
        ['Нас', formatAge(l.ageMonths)],
        ['Хүйс', l.gender === 'male' ? 'Эр' : l.gender === 'female' ? 'Эм' : null],
        ['Дүүрэг', l.district]
      ]
    : [['Ангилал', CATEGORY_LABELS[l.type][l.category]], ['Дүүрэг', l.district], ...attrFacts(l.type, l.attrs || {})];
  const tags = l.type === 'service' ? l.attrs?.tags || [] : [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6">
      <div className="text-sm font-bold text-brown-muted">
        <Link href="/" className="hover:text-berry">
          Нүүр
        </Link>{' '}
        /{' '}
        <Link href={isPet ? '/zaruud' : l.type === 'product' ? '/baraa' : '/uilchilgee'} className="hover:text-berry">
          {isPet ? 'Зарууд' : l.type === 'product' ? 'Бараа' : 'Үйлчилгээ'}
        </Link>{' '}
        / {l.title}
      </div>

      {l.isOwner && l.status !== 'active' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-gold-pale bg-[#FFFBEF] p-4 font-bold">
          <span>
            Таны зар: <span className={`rounded-full px-3 py-1 text-sm font-black ${STATUS_LABELS[l.status].className}`}>{STATUS_LABELS[l.status].label}</span>
            {l.rejectReason && <span className="ml-2 text-berry-dark">— {l.rejectReason}</span>}
          </span>
          <span className="flex gap-2">
            {l.status !== 'sold' && (
              <Link href={`/zar/${l.id}/zasah`} className="nz-btn-ghost">
                Засах
              </Link>
            )}
            <Link href="/minii-zaruud" className="nz-btn-ghost">
              Миний зарууд
            </Link>
          </span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <div className="mx-auto w-full max-w-[560px] p-3">
            {isPet ? (
              <PetFrame frame={l.frame} src={thumb(current, 1000)} alt={l.title} />
            ) : (
              <div
                className={`flex aspect-square w-full items-center justify-center overflow-hidden rounded-[28px] ${(CATEGORY_TONES[l.category] || CATEGORY_TONES.other).bg} ${(CATEGORY_TONES[l.category] || CATEGORY_TONES.other).fg}`}
              >
                {current ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb(current, 1000) || ''} alt={l.title} className="h-full w-full object-cover" />
                ) : (
                  <CategoryIcon category={l.category} size={160} />
                )}
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex flex-wrap justify-center gap-2.5">
              {images.map((img, i) => (
                <button
                  key={img.publicId}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`${i + 1}-р зураг`}
                  className={`h-20 w-20 overflow-hidden rounded-2xl border-4 ${i === active ? 'border-berry' : 'border-white'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(img.url, 200) || ''} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-sand px-3 py-1 text-sm font-black">{CATEGORY_LABELS[l.type][l.category]}</span>
              {l.vaccinated && (
                <span className="flex items-center gap-1 rounded-full bg-leaf-soft px-3 py-1 text-sm font-black text-leaf">
                  <CheckIcon size={14} /> Вакцинтай
                </span>
              )}
              {l.hasDocuments && (
                <span className="flex items-center gap-1 rounded-full bg-sky-soft px-3 py-1 text-sm font-black text-sky">
                  <CheckIcon size={14} /> Бичиг баримттай
                </span>
              )}
            </div>
            <h1 className="text-3xl font-black text-brown sm:text-4xl">{l.title}</h1>
            <p className={`text-3xl font-black ${isAdopt ? 'text-leaf' : 'text-berry-dark'}`}>{listingPriceLabel(l)}</p>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-5 shadow-card">
            {facts
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="flex flex-col">
                  <dt className="text-sm font-bold text-brown-muted">{k}</dt>
                  <dd className="text-base font-black">{v}</dd>
                </div>
              ))}
          </dl>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="rounded-full bg-sky-soft px-3 py-1.5 text-sm font-extrabold text-sky">
                  {t}
                </span>
              ))}
            </div>
          )}

          {l.description && (
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-black">Тайлбар</h2>
              <p className="whitespace-pre-line font-semibold leading-relaxed">{l.description}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-card">
            <span className="text-sm font-bold text-brown-muted">Зар оруулсан</span>
            <span className="text-lg font-black">{l.sellerName}</span>
            {showPhone ? (
              <a href={`tel:${l.contactPhone}`} className="nz-btn-primary text-lg">
                <PhoneIcon /> {l.contactPhone}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => (hasPhoneConsent() ? setShowPhone(true) : setConsentOpen(true))}
                className="nz-btn-primary text-lg"
              >
                <PhoneIcon /> Утас харах
              </button>
            )}
            <p className="text-xs font-bold text-brown-muted">
              Naizkhan.shop нь зөвхөн зар байршуулах платформ. Худалдааны асуудалд хариуцлага хүлээхгүй.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-sm font-bold text-brown-muted">
            <span className="flex items-center gap-1.5">
              <PinIcon /> {l.district}
            </span>
            <span className="flex items-center gap-1.5">
              <EyeIcon /> {l.views} үзсэн
            </span>
            <span>{formatDate(l.createdAt)}</span>
          </div>
        </div>
      </div>
      <PhoneConsentModal
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        onAccept={() => {
          setConsentOpen(false);
          setShowPhone(true);
        }}
      />
    </div>
  );
}
