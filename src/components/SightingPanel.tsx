'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/labels';
import { PHONE_REGEX } from '@/lib/constants';

interface Sighting {
  id: string;
  message: string;
  phone: string | null;
  createdAt: string;
}

/** Бусад хүн: "Би харсан" форм. Эзэн: ирсэн мэдээллүүд. */
export default function SightingPanel({ id, ownerId, kind, active }: { id: string; ownerId: string; kind: 'lost' | 'found'; active: boolean }) {
  const { user, token, ready } = useAuth();
  const isOwner = ready && user?.id === ownerId;
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sightings, setSightings] = useState<Sighting[] | null>(null);

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user, phone]);

  useEffect(() => {
    if (!isOwner || !token) return;
    api<{ items: Sighting[] }>(`/lost-found/${id}/sightings`, { token })
      .then((d) => setSightings(d.items))
      .catch(() => setSightings([]));
  }, [isOwner, token, id]);

  if (isOwner) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-card">
        <h2 className="text-lg font-black">Ирсэн мэдээлэл</h2>
        {sightings === null ? (
          <p className="font-bold text-brown-muted">Ачаалж байна...</p>
        ) : sightings.length === 0 ? (
          <p className="font-bold text-brown-muted">Одоогоор мэдээлэл ирээгүй байна. Зарынхаа холбоосыг Facebook-т хуваалцаарай.</p>
        ) : (
          sightings.map((s) => (
            <div key={s.id} className="rounded-2xl bg-cream p-3">
              <p className="whitespace-pre-line font-bold">{s.message}</p>
              <p className="mt-1 text-sm font-bold text-brown-muted">
                {formatDate(s.createdAt)}
                {s.phone && (
                  <>
                    {' · '}
                    <a href={`tel:${s.phone}`} className="text-berry-dark underline">
                      {s.phone}
                    </a>
                  </>
                )}
              </p>
            </div>
          ))
        )}
      </div>
    );
  }

  if (!active) return null;

  if (sent) {
    return (
      <div className="rounded-3xl bg-leaf-soft p-5 font-black text-leaf">Баярлалаа! Таны мэдээллийг эзэнд нь хүргэлээ.</div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-card"
      onSubmit={async (e) => {
        e.preventDefault();
        setError('');
        if (message.trim().length < 5) return setError('Хаана, хэзээ харснаа бичнэ үү');
        if (phone && !PHONE_REGEX.test(phone)) return setError('Утасны дугаар 8 оронтой');
        setLoading(true);
        try {
          await api(`/lost-found/${id}/sightings`, { method: 'POST', token, body: { message: message.trim(), phone } });
          setSent(true);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
        } finally {
          setLoading(false);
        }
      }}
    >
      <h2 className="text-lg font-black">{kind === 'lost' ? 'Би харсан' : 'Энэ миний амьтан'}</h2>
      <label className="nz-label">
        {kind === 'lost' ? 'Хаана, хэзээ харсан бэ?' : 'Таны амьтан гэдгийг батлах мэдээлэл'}
        <textarea className="nz-input min-h-[100px]" maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <label className="nz-label">
        Таны утас (заавал биш)
        <input className="nz-input" inputMode="numeric" maxLength={8} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
      </label>
      {error && <p className="font-bold text-berry-dark">{error}</p>}
      <button type="submit" disabled={loading} className="nz-btn-primary">
        {loading ? 'Илгээж байна...' : 'Эзэнд мэдэгдэх'}
      </button>
    </form>
  );
}
