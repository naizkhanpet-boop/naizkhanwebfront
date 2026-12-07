'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import RequireAuth from '@/components/RequireAuth';
import { PawIcon } from '@/components/Icons';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/labels';

type PlanType = 'pet' | 'product' | 'service';

interface Plan {
  id: string;
  label: string;
  price: number;
  type: PlanType;
  quota: number;
  prices: Record<string, number>;
}

interface Sub {
  id: string;
  planLabel: string;
  quota: number;
  used?: number;
  expiresAt: string;
}

interface PendingPayment {
  id: string;
  amount: number;
  planLabel?: string | null;
  months?: number | null;
  createdAt: string;
}

interface Bank {
  bank: string;
  account: string;
  holder: string;
  note?: string;
}

interface Mine {
  subscriptions: Sub[];
  pending: PendingPayment | null;
  bank: Bank | null;
}

const MONTHS = [1, 3, 6, 12];
const MONTH_NOTE: Record<number, string> = { 1: '', 3: '10% хямд', 6: '10% хямд', 12: '2 сар үнэгүй' };
const TYPE_ORDER: PlanType[] = ['product', 'service', 'pet'];
const TYPE_LABEL: Record<PlanType, string> = { product: 'Дэлгүүр', service: 'Үйлчилгээ', pet: 'Үржүүлэгч' };
const fmt = (n: number) => `${n.toLocaleString('en-US')}₮`;

function CopyRow({ label, value, copyValue, big }: { label: string; value: string; copyValue?: string; big?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-black uppercase tracking-wide text-brown-muted">{label}</p>
        <p className={`${big ? 'text-2xl' : 'text-lg'} break-all font-black text-brown`}>{value}</p>
      </div>
      <button
        type="button"
        className="nz-btn-ghost min-h-[36px] shrink-0 py-1.5 text-sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(copyValue ?? value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            /* clipboard зөвшөөрөгдөөгүй */
          }
        }}
      >
        {copied ? 'Хуулсан' : 'Хуулах'}
      </button>
    </div>
  );
}

function Buy() {
  const { token, user } = useAuth();
  const sp = useSearchParams();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [mine, setMine] = useState<Mine | null>(null);
  const [planId, setPlanId] = useState(sp.get('plan') || '');
  const [months, setMonths] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([
        api<{ plans: Plan[] }>('/subscriptions/plans'),
        api<Mine>('/subscriptions/mine', { token })
      ]);
      setPlans(p.plans);
      setMine(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ачаалж чадсангүй');
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (plans.length && !plans.some((p) => p.id === planId)) setPlanId(plans[0].id);
  }, [plans, planId]);

  const plan = plans.find((p) => p.id === planId);
  const total = plan ? plan.prices[String(months)] ?? plan.price * months : 0;

  const order = async () => {
    if (!plan) return;
    setBusy(true);
    setError('');
    try {
      await api('/subscriptions', { method: 'POST', token, body: { plan: plan.id, months } });
      await load();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа гарлаа');
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!window.confirm('Багцын захиалгаа цуцлах уу?\n\nТөлбөрөө аль хэдийн шилжүүлсэн бол цуцлахгүйгээр бидэнтэй холбогдоно уу.')) return;
    setError('');
    try {
      await api('/subscriptions/request', { method: 'DELETE', token });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа гарлаа');
    }
  };

  if (!mine) {
    return (
      <div className="flex justify-center py-20">
        {error ? (
          <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{error}</p>
        ) : (
          <PawIcon size={48} className="animate-bounce text-peach" />
        )}
      </div>
    );
  }

  const phone = user?.phone || '';

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1">
        <Link href="/bagts" className="font-bold text-brown-muted hover:text-berry">
          ← Багцууд
        </Link>
        <h1 className="text-3xl font-black text-brown">{mine.pending ? 'Төлбөр хийх' : 'Багц захиалах'}</h1>
      </div>

      {error && <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{error}</p>}

      {mine.subscriptions.length > 0 && (
        <div className="flex flex-col gap-2 rounded-[24px] bg-white p-4 shadow-card">
          <p className="font-black text-brown">Таны идэвхтэй багц</p>
          {mine.subscriptions.map((s) => (
            <p key={s.id} className="text-sm font-bold text-brown-muted">
              {s.planLabel} · {s.used ?? 0}/{s.quota} зар · {formatDate(s.expiresAt)} хүртэл
            </p>
          ))}
          <p className="text-sm font-bold text-brown-muted">Ижил багцыг дахин захиалбал хугацаа нь сунгагдана.</p>
        </div>
      )}

      {mine.pending ? (
        <section className="flex flex-col gap-3 rounded-[26px] bg-cream p-5" aria-labelledby="pay">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="pay" className="text-xl font-black text-brown">
              {mine.pending.planLabel} · {mine.pending.months} сар
            </h2>
            <span className="rounded-full bg-gold-pale px-3 py-1 text-xs font-black text-brown">Төлбөр хүлээгдэж байна</span>
          </div>

          {mine.bank && (
            <>
              <CopyRow label="Банк" value={mine.bank.bank} />
              <CopyRow label="Дансны дугаар" value={mine.bank.account} />
              {mine.bank.holder && <CopyRow label="Хүлээн авагч" value={mine.bank.holder} />}
            </>
          )}
          <CopyRow label="Шилжүүлэх дүн" value={fmt(mine.pending.amount)} copyValue={String(mine.pending.amount)} big />
          <CopyRow label="Гүйлгээний утга" value={phone} big />

          <p className="rounded-2xl bg-white px-4 py-3 font-bold text-berry-dark">
            Гүйлгээний утга дээр зөвхөн утасны дугаараа ({phone}) бичиж, яг {fmt(mine.pending.amount)} шилжүүлнэ үү.
          </p>
          <p className="font-bold text-brown-muted">
            Бид төлбөрийг шалгаад ихэвчлэн 24 цагийн дотор багцыг идэвхжүүлнэ. Идэвхжмэгц "Миний зарууд" хуудсанд багц тань харагдана.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/minii-zaruud" className="nz-btn-primary">
              Миний зарууд
            </Link>
            <button type="button" className="nz-btn-ghost" onClick={cancel}>
              Захиалга цуцлах
            </button>
          </div>
        </section>
      ) : (
        <>
          {TYPE_ORDER.map((t) => {
            const list = plans.filter((p) => p.type === t);
            if (!list.length) return null;
            return (
              <fieldset key={t} className="flex flex-col gap-2">
                <legend className="mb-2 text-lg font-black text-brown">{TYPE_LABEL[t]}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {list.map((p) => (
                    <label
                      key={p.id}
                      className={`flex cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-white p-4 shadow-card transition ${
                        planId === p.id ? 'border-berry' : 'border-transparent hover:border-peach'
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan"
                        value={p.id}
                        checked={planId === p.id}
                        onChange={() => setPlanId(p.id)}
                        className="sr-only"
                      />
                      <span className="font-black text-brown">{p.label}</span>
                      <span className="text-sm font-bold text-brown-muted">
                        Зэрэг {p.quota} зар · {fmt(p.price)}/сар
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-lg font-black text-brown">Хугацаа</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MONTHS.map((m) => (
                <label
                  key={m}
                  className={`flex cursor-pointer flex-col gap-0.5 rounded-2xl border-2 bg-white p-3 text-center shadow-card transition ${
                    months === m ? 'border-berry' : 'border-transparent hover:border-peach'
                  }`}
                >
                  <input type="radio" name="months" value={m} checked={months === m} onChange={() => setMonths(m)} className="sr-only" />
                  <span className="font-black text-brown">{m} сар</span>
                  {plan && <span className="text-sm font-bold text-brown-muted">{fmt(plan.prices[String(m)] ?? plan.price * m)}</span>}
                  {MONTH_NOTE[m] && <span className="text-xs font-black text-leaf">{MONTH_NOTE[m]}</span>}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-white p-5 shadow-card">
            <div>
              <p className="font-bold text-brown-muted">
                {plan?.label} · {months} сар
              </p>
              <p className="text-3xl font-black text-berry-dark">{fmt(total)}</p>
            </div>
            <button type="button" className="nz-btn-primary" disabled={busy || !plan} onClick={order}>
              {busy ? 'Түр хүлээнэ үү...' : 'Захиалах'}
            </button>
          </div>
          <p className="text-sm font-bold text-brown-muted">
            Захиалсны дараа дансны мэдээлэл гарна. Төлбөр шалгагдсаны дараа багц идэвхжинэ.
          </p>
        </>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth>
      <Suspense fallback={null}>
        <Buy />
      </Suspense>
    </RequireAuth>
  );
}