'use client';

import { useState } from 'react';
import type { BankInfo, Payment } from '@/lib/types';
import { formatPrice } from '@/lib/labels';

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
      <div className="flex min-w-0 flex-col">
        <span className="text-xs font-bold text-brown-muted">{label}</span>
        <span className="truncate text-lg font-black">{value || '—'}</span>
      </div>
      {value && (
        <button
          type="button"
          className="shrink-0 rounded-full border-2 border-line bg-white px-3 py-1.5 text-sm font-black"
          onClick={() => {
            navigator.clipboard?.writeText(value).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? 'Хуулсан' : 'Хуулах'}
        </button>
      )}
    </div>
  );
}

/** Дансаар төлөх заавар — админ гүйлгээг шалгаад зарыг идэвхжүүлнэ */
export default function PaymentInfo({ payment, bank }: { payment: Payment; bank: BankInfo | null }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-line p-4">
        {payment.breakdown.map((b) => (
          <div key={b.label} className="flex justify-between gap-3 font-bold">
            <span className="text-brown-muted">{b.label}</span>
            <span>{formatPrice(b.amount)}</span>
          </div>
        ))}
        <div className="mt-1 flex justify-between border-t-2 border-line pt-2 text-lg font-black">
          <span>Нийт</span>
          <span className="text-berry-dark">{formatPrice(payment.amount)}</span>
        </div>
      </div>
      <CopyRow label="Банк" value={bank?.bank || ''} />
      <CopyRow label="Дансны дугаар" value={bank?.account || ''} />
      <CopyRow label="Хүлээн авагч" value={bank?.holder || ''} />
      <CopyRow label="Гүйлгээний утга (заавал)" value={payment.referenceCode} />
      <p className="text-sm font-bold text-brown-muted">
        {bank?.note || 'Гүйлгээний утга дээр лавлах кодоо заавал бичнэ үү.'} Төлбөр баталгаажмагц таны зар автоматаар нийтлэгдэнэ.
      </p>
    </div>
  );
}
