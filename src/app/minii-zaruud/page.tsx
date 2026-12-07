'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import PaymentInfo from '@/components/PaymentInfo';
import PetFrame from '@/components/PetFrame';
import { PawIcon } from '@/components/Icons';
import { api, thumb } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ANIMAL_LABELS, STATUS_LABELS, formatDate, listingPriceLabel } from '@/lib/labels';
import type { BankInfo, Listing, LostFound, Meta, Payment, User } from '@/lib/types';

interface Subscription {
  id: string;
  plan: string;
  planLabel: string;
  listingType: 'pet' | 'product' | 'service' | null;
  quota: number;
  used?: number;
  expiresAt: string;
}

const SUB_TYPE_LABEL: Record<string, string> = { pet: 'амьтны зар', product: 'барааны зар', service: 'үйлчилгээний зар' };

function MyListings() {
  const { token, user, logout } = useAuth();
  const [items, setItems] = useState<Listing[] | null>(null);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [lost, setLost] = useState<LostFound[]>([]);
  const [bank, setBank] = useState<BankInfo | null>(null);
  const [openPay, setOpenPay] = useState<{ listingId: string; payment: Payment } | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [mine, lf, meta] = await Promise.all([
        api<{ items: Listing[]; subscriptions?: Subscription[] }>('/listings/mine', { token }),
        api<{ items: LostFound[] }>('/lost-found/mine', { token }),
        api<Meta>('/meta')
      ]);
      setItems(mine.items);
      setSubs(mine.subscriptions || []);
      setLost(lf.items);
      setBank(meta.bank);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ачаалж чадсангүй');
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (fn: () => Promise<unknown>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError('');
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа гарлаа');
    }
  };

  const renew = (l: Listing) =>
    act(async () => {
      const d = await api<{ payment: Payment | null; bank?: BankInfo }>(`/listings/${l.id}/renew`, { method: 'POST', token });
      if (d.payment) setOpenPay({ listingId: l.id, payment: d.payment });
    });

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-brown">Миний зарууд</h1>
          <p className="font-bold text-brown-muted">
            {user?.name} · {user?.phone}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/zar-oruulah?new=${Date.now()}`} className="nz-btn-primary">
            + Зар оруулах
          </Link>
          <button type="button" onClick={logout} className="nz-btn-ghost">
            Гарах
          </button>
        </div>
      </div>

      <ProfileCard />

      {subs.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {subs.map((s) => {
            const used = s.used ?? 0;
            const pct = Math.min(100, Math.round((used / Math.max(1, s.quota)) * 100));
            return (
              <div key={s.id} className="flex flex-col gap-2 rounded-[26px] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-black text-brown">{s.planLabel}</span>
                  <span className="rounded-full bg-leaf-soft px-3 py-1 text-xs font-black text-leaf">Идэвхтэй</span>
                </div>
                <p className="text-sm font-bold text-brown-muted">
                  {used} / {s.quota} {s.listingType ? SUB_TYPE_LABEL[s.listingType] : 'зар'} · {formatDate(s.expiresAt)} хүртэл
                </p>
                <div className="h-2.5 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={s.quota}>
                  <div className={`h-full rounded-full ${pct >= 100 ? 'bg-berry' : 'bg-leaf'}`} style={{ width: `${pct}%` }} />
                </div>
                {pct >= 100 && (
                  <p className="text-sm font-bold text-berry-dark">
                    Багцын хязгаар дүүрсэн. Хуучин зараа "Зарагдсан" гэж тэмдэглэх эсвэл том багц руу шилжээрэй.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <Link
          href="/bagts"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-dashed border-peach bg-white px-5 py-4 transition hover:border-berry"
        >
          <span className="flex flex-col">
            <span className="font-black text-brown">Дэлгүүр, үйлчилгээ эсвэл үржүүлэгч үү?</span>
            <span className="text-sm font-bold text-brown-muted">Сарын багцаар олон зараа нэг зарын үнээс хямд байршуулаарай.</span>
          </span>
          <span className="font-black text-berry-dark">Багцууд →</span>
        </Link>
      )}

      {error && <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{error}</p>}

      {items === null ? (
        <div className="flex justify-center py-16">
          <PawIcon size={48} className="animate-bounce text-peach" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[26px] bg-white px-6 py-14 text-center">
          <PawIcon size={56} className="text-peach" />
          <p className="text-xl font-black text-brown">Танд одоогоор зар алга</p>
          <Link href={`/zar-oruulah?new=${Date.now()}`} className="nz-btn-primary">
            Анхны зараа үнэгүй оруулах
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((l) => {
            const st = STATUS_LABELS[l.status];
            const pay = openPay?.listingId === l.id ? openPay.payment : l.pendingPayment;
            const inPackage = Boolean((l as Listing & { subscriptionId?: string | null }).subscriptionId);
            return (
              <div key={l.id} className="flex flex-col gap-4 rounded-[26px] bg-white p-4 shadow-card sm:flex-row">
                <div className="w-full shrink-0 sm:w-36">
                  {l.type === 'pet' ? (
                    <PetFrame frame={l.frame} src={thumb(l.cover, 300)} alt={l.title} compact />
                  ) : (
                    <div className="aspect-square overflow-hidden rounded-2xl bg-sand">
                      {l.cover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumb(l.cover, 300) || ''} alt={l.title} className="h-full w-full object-cover" />
                      )}
                    </div>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${st.className}`}>{st.label}</span>
                    {inPackage && <span className="rounded-full bg-gold-pale px-3 py-1 text-xs font-black text-brown">Багцаар</span>}
                    {l.status === 'active' && l.expiresAt && (
                      <span className="text-sm font-bold text-brown-muted">{formatDate(l.expiresAt)} хүртэл</span>
                    )}
                  </div>
                  <Link href={`/zar/${l.id}`} className="text-lg font-black hover:text-berry">
                    {l.title}
                  </Link>
                  <p className="text-sm font-bold text-brown-muted">
                    {listingPriceLabel(l)} · {l.district} · {l.views} үзсэн
                  </p>
                  {l.status === 'pending_review' && (
                    <p className="text-sm font-bold text-brown-muted">
                      {pay ? 'Төлбөрөө шилжүүлсний дараа админ шалгаад нийтэлнэ.' : 'Админ шалгаад нийтэлнэ. Ихэвчлэн 24 цагийн дотор.'}
                    </p>
                  )}
                  {l.rejectReason && l.status === 'rejected' && <p className="text-sm font-bold text-berry-dark">Шалтгаан: {l.rejectReason}</p>}

                  {pay && (
                    <details className="rounded-2xl bg-cream p-3" open={openPay?.listingId === l.id}>
                      <summary className="cursor-pointer font-black text-berry-dark">
                        Төлбөр хүлээгдэж байна · {pay.referenceCode} — төлөх заавар
                      </summary>
                      <div className="mt-3">
                        <PaymentInfo payment={pay} bank={bank} />
                      </div>
                    </details>
                  )}

                  <div className="mt-1 flex flex-wrap gap-2">
                    {l.status !== 'sold' && (
                      <Link href={`/zar/${l.id}/zasah`} className="nz-btn-ghost min-h-[38px] py-2 text-sm">
                        {l.status === 'rejected' ? 'Засаад дахин илгээх' : 'Засах'}
                      </Link>
                    )}
                    {(l.status === 'active' || l.status === 'expired') && !l.pendingPayment && (
                      <button type="button" className="nz-btn-ghost min-h-[38px] py-2 text-sm" onClick={() => renew(l)}>
                        Сунгах
                      </button>
                    )}
                    {l.status === 'active' && (
                      <button
                        type="button"
                        className="nz-btn-ghost min-h-[38px] py-2 text-sm"
                        onClick={() => act(() => api(`/listings/${l.id}/sold`, { method: 'POST', token }), 'Зарагдсан гэж тэмдэглэх үү?')}
                      >
                        {l.type === 'pet' && l.category === 'adopt' ? 'Үрчлэгдсэн' : 'Зарагдсан'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="min-h-[38px] rounded-full px-4 py-2 text-sm font-black text-berry-dark hover:bg-coral-soft"
                      onClick={() => act(() => api(`/listings/${l.id}`, { method: 'DELETE', token }), 'Зарыг устгах уу? Устгасан зар сайтад харагдахгүй болно.')}
                    >
                      Устгах
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-brown">Алга болсон / олдсон зарууд</h2>
        <Link href="/alga-bolson/shine" className="nz-btn-ghost">
          + Алга болсон зар
        </Link>
      </div>
      {lost.length === 0 ? (
        <p className="rounded-3xl bg-white p-5 font-bold text-brown-muted">Алга болсон зар байхгүй.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {lost.map((x) => (
            <div key={x.id} className="flex flex-col gap-2 rounded-3xl bg-white p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <Link href={`/alga-bolson/${x.id}`} className="font-black hover:text-berry">
                  {x.kind === 'lost' ? 'Алга болсон' : 'Олдсон'}: {x.petName || ANIMAL_LABELS[x.animal]}
                </Link>
                <span className={`rounded-full px-3 py-1 text-xs font-black ${x.status === 'active' ? 'bg-coral-soft text-berry-dark' : 'bg-leaf-soft text-leaf'}`}>
                  {x.status === 'active' ? 'Хайж байна' : x.status === 'resolved' ? 'Шийдэгдсэн' : 'Нуусан'}
                </span>
              </div>
              <p className="text-sm font-bold text-brown-muted">
                {x.district} · {formatDate(x.eventDate)} · {x.sightingsCount || 0} мэдээлэл ирсэн
              </p>
              <div className="flex gap-2">
                <Link href={`/alga-bolson/${x.id}`} className="nz-btn-ghost min-h-[38px] py-2 text-sm">
                  Мэдээлэл харах
                </Link>
                {x.status === 'active' && (
                  <button
                    type="button"
                    className="nz-btn-ghost min-h-[38px] py-2 text-sm"
                    onClick={() => act(() => api(`/lost-found/${x.id}/resolve`, { method: 'POST', token }), 'Олдсон / шийдэгдсэн гэж тэмдэглэх үү?')}
                  >
                    {x.kind === 'lost' ? 'Олдсон!' : 'Эзэн нь олдсон'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileCard() {
  const { user, token, login } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-[26px] bg-white p-4 shadow-card"
      onSubmit={async (e) => {
        e.preventDefault();
        setMsg('');
        setBusy(true);
        try {
          const d = await api<{ user: User }>('/auth/me', { method: 'PATCH', token, body: { name: name.trim() } });
          if (token) login(token, d.user);
          setMsg('Хадгалагдлаа');
        } catch (err) {
          setMsg(err instanceof Error ? err.message : 'Алдаа');
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className="nz-label min-w-[200px] flex-1">
        Нэр
        <input className="nz-input" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="nz-label min-w-[160px]">
        Утас
        <span className="nz-input opacity-70">{user.phone}</span>
      </div>
      <button type="submit" disabled={busy || name.trim() === user.name} className="nz-btn-dark">
        Хадгалах
      </button>
      {msg && <span className="w-full text-sm font-black text-leaf">{msg}</span>}
    </form>
  );
}

export default function Page() {
  return (
    <RequireAuth>
      <MyListings />
    </RequireAuth>
  );
}