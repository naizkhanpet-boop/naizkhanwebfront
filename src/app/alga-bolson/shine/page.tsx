'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import ImageUploader, { type UploadedImage } from '@/components/ImageUploader';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ANIMAL_LABELS } from '@/lib/labels';
import { DISTRICTS, PHONE_REGEX } from '@/lib/constants';
import type { LostFound } from '@/lib/types';

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function Form() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [kind, setKind] = useState<'lost' | 'found'>('lost');
  const [animal, setAnimal] = useState('dog');
  const [petName, setPetName] = useState('');
  const [district, setDistrict] = useState('');
  const [locationText, setLocationText] = useState('');
  const [eventDate, setEventDate] = useState(today());
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && !contactPhone) setContactPhone(user.phone);
  }, [user, contactPhone]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!district) return setError('Дүүргээ сонгоно уу');
    if (locationText.trim().length < 3) return setError('Хаана болсныг бичнэ үү');
    if (!PHONE_REGEX.test(contactPhone)) return setError('Утасны дугаар 8 оронтой');
    setLoading(true);
    try {
      const d = await api<{ item: LostFound }>('/lost-found', {
        method: 'POST',
        token,
        body: {
          kind,
          animal,
          petName: petName.trim() || null,
          district,
          locationText: locationText.trim(),
          eventDate,
          description: description.trim(),
          contactPhone,
          imagePublicId: images[0]?.publicId || null
        }
      });
      router.push(`/alga-bolson/${d.item.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-black text-brown">Алга болсон / олдсон зар</h1>
        <p className="font-bold text-brown-muted">Үнэгүй, шууд нийтлэгдэнэ. Найзаа хурдан олоход тань тусална.</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-5 rounded-[30px] bg-white p-6 shadow-card sm:p-8">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setKind('lost')}
            className={`rounded-3xl border-2 p-4 font-black ${kind === 'lost' ? 'border-berry bg-coral-soft text-berry-dark' : 'border-line'}`}
          >
            Миний амьтан алга болсон
          </button>
          <button
            type="button"
            onClick={() => setKind('found')}
            className={`rounded-3xl border-2 p-4 font-black ${kind === 'found' ? 'border-leaf bg-leaf-soft text-leaf' : 'border-line'}`}
          >
            Би амьтан олсон
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-black">Амьтан</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(ANIMAL_LABELS).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setAnimal(id)} className={`nz-chip ${animal === id ? 'nz-chip-active' : ''}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {kind === 'lost' && (
            <label className="nz-label">
              Амьтны нэр
              <input className="nz-input" maxLength={40} value={petName} onChange={(e) => setPetName(e.target.value)} />
            </label>
          )}
          <label className="nz-label">
            {kind === 'lost' ? 'Алга болсон өдөр' : 'Олсон өдөр'}
            <input type="date" className="nz-input" max={today()} value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
          </label>
          <label className="nz-label">
            Дүүрэг
            <select className="nz-input" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">Сонгох</option>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="nz-label">
            Холбоо барих утас
            <input className="nz-input" inputMode="numeric" maxLength={8} value={contactPhone} onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, ''))} />
          </label>
          <label className="nz-label sm:col-span-2">
            Яг хаана?
            <input
              className="nz-input"
              maxLength={200}
              placeholder="Жишээ нь: 19-р хороолол, Номин супермаркетийн орчим"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
            />
          </label>
          <label className="nz-label sm:col-span-2">
            Тодорхойлолт
            <textarea
              className="nz-input min-h-[110px]"
              maxLength={2000}
              placeholder="Өнгө, хүзүүвч, онцгой тэмдэг, зан төлөв..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[15px] font-black">Зураг (1 зураг)</span>
          <ImageUploader value={images} onChange={setImages} max={1} />
        </div>

        {error && <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{error}</p>}
        <button type="submit" disabled={loading} className="nz-btn-primary text-base">
          {loading ? 'Нийтэлж байна...' : 'Нийтлэх'}
        </button>
      </form>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth>
      <Form />
    </RequireAuth>
  );
}
