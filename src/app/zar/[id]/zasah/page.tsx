'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import ImageUploader, { type UploadedImage } from '@/components/ImageUploader';
import PaymentInfo from '@/components/PaymentInfo';
import { ProductAttrFields, ServiceAttrFields } from '@/components/AttrFields';
import { PawIcon } from '@/components/Icons';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ANIMAL_LABELS, CATEGORY_LABELS, STATUS_LABELS, TYPE_LABELS } from '@/lib/labels';
import { DISTRICTS, PHONE_REGEX } from '@/lib/constants';
import type { BankInfo, Listing, ListingAttrs, Payment } from '@/lib/types';

function EditForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { token } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loadError, setLoadError] = useState('');

  const [title, setTitle] = useState('');
  const [animal, setAnimal] = useState('dog');
  const [breed, setBreed] = useState('');
  const [ageMonths, setAgeMonths] = useState('');
  const [gender, setGender] = useState<'' | 'male' | 'female'>('');
  const [vaccinated, setVaccinated] = useState(false);
  const [hasDocuments, setHasDocuments] = useState(false);
  const [price, setPrice] = useState('');
  const [district, setDistrict] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [attrs, setAttrs] = useState<ListingAttrs>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resubmitted, setResubmitted] = useState<{ payment: Payment; bank: BankInfo | null } | null>(null);

  useEffect(() => {
    api<{ listing: Listing }>(`/listings/${id}`, { token })
      .then(({ listing: l }) => {
        if (!l.isOwner) throw new Error('Энэ зар таных биш байна');
        setListing(l);
        setTitle(l.title);
        setAnimal(l.animal || 'dog');
        setBreed(l.breed || '');
        setAgeMonths(l.ageMonths !== null ? String(l.ageMonths) : '');
        setGender(l.gender || '');
        setVaccinated(l.vaccinated);
        setHasDocuments(l.hasDocuments);
        setPrice(l.price !== null ? String(l.price) : '');
        setDistrict(l.district);
        setContactPhone(l.contactPhone);
        setDescription(l.description);
        setImages(l.images || []);
        setAttrs(l.attrs || {});
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Зар олдсонгүй'));
  }, [id, token]);

  if (loadError) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
        <PawIcon size={64} className="text-peach" />
        <h1 className="text-2xl font-black text-brown">{loadError}</h1>
        <Link href="/minii-zaruud" className="nz-btn-primary">
          Миний зарууд
        </Link>
      </div>
    );
  }
  if (!listing) {
    return (
      <div className="flex justify-center py-24">
        <PawIcon size={48} className="animate-bounce text-peach" />
      </div>
    );
  }

  const l = listing;
  const isPet = l.type === 'pet';
  const isAdopt = isPet && l.category === 'adopt';

  if (resubmitted) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-10">
        <h1 className="text-center text-3xl font-black text-brown">Дахин илгээгдлээ!</h1>
        <p className="text-center font-bold text-brown-muted">Төлбөрөө шилжүүлсний дараа админ шалгаад нийтэлнэ.</p>
        <div className="rounded-[28px] bg-white p-6 shadow-card">
          <PaymentInfo payment={resubmitted.payment} bank={resubmitted.bank} />
        </div>
        <Link href="/minii-zaruud" className="nz-btn-primary self-center">
          Миний зарууд
        </Link>
      </div>
    );
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3) return setError('Гарчиг 3-аас дээш тэмдэгттэй байна');
    if (!district) return setError('Дүүргээ сонгоно уу');
    if (!PHONE_REGEX.test(contactPhone)) return setError('Холбоо барих утас 8 оронтой байна');
    if (isPet && images.length < 1) return setError('Дор хаяж 1 зураг үлдээнэ үү');
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        title: title.trim(),
        description: description.trim(),
        district,
        contactPhone,
        images: images.map((i) => i.publicId)
      };
      if (!isAdopt) body.price = price ? Number(price) : null;
      if (isPet) Object.assign(body, { animal, breed: breed.trim() || null, ageMonths: ageMonths ? Number(ageMonths) : null, gender: gender || null, vaccinated, hasDocuments });
      else body.attrs = attrs;
      const d = await api<{ listing: Listing; payment: Payment | null; bank: BankInfo | null }>(`/listings/${l.id}`, {
        method: 'PATCH',
        token,
        body
      });
      if (d.payment) setResubmitted({ payment: d.payment, bank: d.bank });
      else router.push('/minii-zaruud');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
      setSaving(false);
    }
  };

  const notice =
    l.status === 'active'
      ? 'Засвар хадгалахад зар дахин админы шалгалтад орж, батлагдах хүртэл түр нийтэд харагдахгүй. Үлдсэн хугацаа хэвээр.'
      : l.status === 'rejected'
        ? `Татгалзсан шалтгаан: ${l.rejectReason || '—'}. Засаад хадгалахад дахин шалгалтад илгээгдэнэ.`
        : null;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2">
        <div className="text-sm font-bold text-brown-muted">
          <Link href="/minii-zaruud" className="hover:text-berry">
            Миний зарууд
          </Link>{' '}
          / Засах
        </div>
        <h1 className="text-3xl font-black text-brown">Зар засах</h1>
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-black ${STATUS_LABELS[l.status].className}`}>{STATUS_LABELS[l.status].label}</span>
          <span className="rounded-full bg-sand px-3 py-1 text-xs font-black">
            {TYPE_LABELS[l.type]} · {CATEGORY_LABELS[l.type][l.category]}
          </span>
        </div>
      </div>

      {notice && <p className="rounded-2xl border-2 border-gold-pale bg-[#FFFBEF] px-4 py-3 font-bold">{notice}</p>}

      <form onSubmit={save} className="flex flex-col gap-5 rounded-[30px] bg-white p-6 shadow-card sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="nz-label sm:col-span-2">
            {l.type === 'service' ? 'Байгууллагын нэр' : l.type === 'product' ? 'Барааны нэр' : 'Гарчиг'}
            <input className="nz-input" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          {isPet && (
            <>
              <label className="nz-label">
                Амьтан
                <select className="nz-input" value={animal} onChange={(e) => setAnimal(e.target.value)}>
                  {Object.entries(ANIMAL_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="nz-label">
                Үүлдэр
                <input className="nz-input" maxLength={60} value={breed} onChange={(e) => setBreed(e.target.value)} />
              </label>
              <label className="nz-label">
                Нас (сараар)
                <input className="nz-input" inputMode="numeric" value={ageMonths} onChange={(e) => setAgeMonths(e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </label>
              <label className="nz-label">
                Хүйс
                <select className="nz-input" value={gender} onChange={(e) => setGender(e.target.value as '' | 'male' | 'female')}>
                  <option value="">Сонгоогүй</option>
                  <option value="male">Эр</option>
                  <option value="female">Эм</option>
                </select>
              </label>
              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="flex items-center gap-2.5 font-extrabold">
                  <input type="checkbox" className="h-5 w-5 accent-berry" checked={vaccinated} onChange={(e) => setVaccinated(e.target.checked)} />
                  Вакцинтай
                </label>
                <label className="flex items-center gap-2.5 font-extrabold">
                  <input type="checkbox" className="h-5 w-5 accent-berry" checked={hasDocuments} onChange={(e) => setHasDocuments(e.target.checked)} />
                  Бичиг баримттай
                </label>
              </div>
            </>
          )}

          {!isAdopt && (
            <label className="nz-label">
              {l.type === 'service' ? 'Үнэ (₮-аас эхэлнэ)' : 'Үнэ (₮)'}
              <input className="nz-input" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} />
            </label>
          )}
          <label className="nz-label">
            Дүүрэг
            <select className="nz-input" value={district} onChange={(e) => setDistrict(e.target.value)}>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="nz-label">
            Холбоо барих утас
            <input className="nz-input" inputMode="numeric" maxLength={8} value={contactPhone} onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, ''))} />
          </label>

          {l.type === 'product' && <ProductAttrFields value={attrs} onChange={setAttrs} />}
          {l.type === 'service' && <ServiceAttrFields value={attrs} onChange={setAttrs} />}

          <label className="nz-label sm:col-span-2">
            Тайлбар
            <textarea className="nz-input min-h-[130px]" maxLength={3000} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[15px] font-black">Зураг</span>
          <ImageUploader value={images} onChange={setImages} />
        </div>

        {error && <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <Link href="/minii-zaruud" className="nz-btn-ghost">
            Болих
          </Link>
          <button type="submit" disabled={saving} className="nz-btn-primary">
            {saving ? 'Хадгалж байна...' : l.status === 'rejected' ? 'Засаад дахин илгээх' : 'Хадгалах'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth>
      <EditForm />
    </RequireAuth>
  );
}
