'use client';

import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';

const KEY = 'nz_phone_consent';

/** Энэ session-д аль хэдийн зөвшөөрсөн эсэх */
export function hasPhoneConsent(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function rememberConsent() {
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch {}
}

/**
 * "Утас харах" дарахад гарах анхааруулга (Зуслантай адил).
 * Naizkhan.love нь зөвхөн зар байршуулах платформ — худалдааны асуудалд хариуцлага хүлээхгүй.
 */
export default function PhoneConsentModal({ open, onAccept, onClose }: { open: boolean; onAccept: () => void; onClose: () => void }) {
  const acceptRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    acceptRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="nz-consent-title"
        className="relative flex w-full max-w-md flex-col gap-4 rounded-[28px] bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Хаах"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full hover:bg-sand"
        >
          <CloseIcon />
        </button>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-pale text-2xl font-black text-brown" aria-hidden="true">
          !
        </span>
        <h2 id="nz-consent-title" className="text-2xl font-black text-brown">
          Анхааруулга
        </h2>
        <p className="font-bold leading-relaxed">
          Naizkhan.love нь зөвхөн <strong className="font-black">зар байршуулах</strong> платформ юм. Худалдаа, төлбөр тооцоо, амьтны эрүүл мэнд, бараа,
          үйлчилгээний чанартай холбоотой аливаа асуудалд Naizkhan.love <strong className="font-black text-berry-dark">хариуцлага хүлээхгүй</strong>.
        </p>
        <ul className="flex flex-col gap-2 rounded-2xl bg-cream p-4 text-sm font-bold">
          <li>• Урьдчилгаа мөнгө шилжүүлэхээс өмнө амьтан, барааг биечлэн үзээрэй.</li>
          <li>• Вакцины дэвтэр, бичиг баримтыг шалгаарай.</li>
          <li>• Сэжигтэй зар байвал бидэнд мэдэгдээрэй.</li>
        </ul>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <button type="button" onClick={onClose} className="nz-btn-ghost flex-1">
            Болих
          </button>
          <button
            ref={acceptRef}
            type="button"
            onClick={() => {
              rememberConsent();
              onAccept();
            }}
            className="nz-btn-primary flex-1"
          >
            Ойлголоо, утас харах
          </button>
        </div>
      </div>
    </div>
  );
}
