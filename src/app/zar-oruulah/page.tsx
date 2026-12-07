'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import ImageUploader, { type UploadedImage } from '@/components/ImageUploader';
import PetFrame from '@/components/PetFrame';
import PaymentInfo from '@/components/PaymentInfo';
import { CheckIcon, PawIcon } from '@/components/Icons';
import { ProductAttrFields, ServiceAttrFields } from '@/components/AttrFields';
import { api, thumb } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ANIMAL_LABELS, CATEGORY_LABELS, FRAME_LABELS, TYPE_LABELS, formatPrice } from '@/lib/labels';
import { DISTRICTS, FREE_FRAMES, MAX_IMAGES, PAID_FRAMES, PHONE_REGEX } from '@/lib/constants';
import type { BankInfo, Frame, Listing, ListingAttrs, ListingType, Meta, Payment } from '@/lib/types';

const STEPS = ['Төрөл', 'Мэдээлэл', 'Зураг', 'Frame', 'Төлбөр'];

interface Quote {
  amount: number;
  breakdown: { label: string; amount: number }[];
  firstFree: boolean;
}

interface CreateResult {
  listing: Listing;
  payment: Payment | null;
  bank: BankInfo | null;
  firstFree?: boolean;
}

function Wizard({ onNew }: { onNew: () => void }) {
  const sp = useSearchParams();
  const { user, token } = useAuth();
  const initialType = (['pet', 'product', 'service'].includes(sp.get('type') || '') ? sp.get('type') : 'pet') as ListingType;

  const [meta, setMeta] = useState<Meta | null>(null);
  const [step, setStep] = useState(0);
  const [type, setType] = useState<ListingType>(initialType);
  const [category, setCategory] = useState(initialType === 'pet' ? (sp.get('category') === 'adopt' ? 'adopt' : 'sale') : '');
  const [animal, setAnimal] = useState('dog');
  const [title, setTitle] = useState('');
  const [breed, setBreed] = useState('');
  const [ageValue, setAgeValue] = useState('');
  const [ageUnit, setAgeUnit] = useState<'month' | 'year'>('month');
  const [gender, setGender] = useState<'' | 'male' | 'female'>('');
  const [vaccinated, setVaccinated] = useState(false);
  const [hasDocuments, setHasDocuments] = useState(false);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [frame, setFrame] = useState<Frame>('paw');
  const [attrs, setAttrs] = useState<ListingAttrs>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CreateResult | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState('');

  useEffect(() => {
    api<Meta>('/meta').then(setMeta).catch(() => setMeta(null));
  }, []);
  useEffect(() => {
    if (user && !contactPhone) setContactPhone(user.phone);
  }, [user, contactPhone]);

  const isPet = type === 'pet';
  const isAdopt = isPet && category === 'adopt';
  const steps = isPet ? STEPS : STEPS.filter((s) => s !== 'Frame');
  const stepName = steps[step];

  // Төрөлд хамаарах бүх талбарыг цэвэрлэнэ (дүүрэг, утас бүх төрөлд ижил тул үлдэнэ)
  const resetDetails = () => {
    setAnimal('dog');
    setTitle('');
    setBreed('');
    setAgeValue('');
    setAgeUnit('month');
    setGender('');
    setVaccinated(false);
    setHasDocuments(false);
    setPrice('');
    setDescription('');
    setImages([]);
    setFrame('paw');
    setAttrs({});
    setError('');
  };

  const hasDetails = Boolean(title.trim() || price || description.trim() || breed.trim() || ageValue || images.length);

  const changeType = (t: ListingType) => {
    if (t === type) return;
    if (hasDetails && !window.confirm(`${TYPE_LABELS[t]} рүү солих уу? Одоо оруулсан гарчиг, үнэ, тайлбар, зураг арилна.`)) return;
    setType(t);
    setCategory(t === 'pet' ? 'sale' : '');
    resetDetails();
  };

  // Төлбөрийн дүнг backend тооцно (шатлалтай үнэ, анхны үнэгүй зар, frame) — дэлгэц ба бодит төлбөр зөрөхгүй
  useEffect(() => {
    if (stepName !== 'Төлбөр' || !token) return;
    let cancelled = false;
    setQuote(null);
    setQuoteError('');
    api<Quote>('/listings/quote', {
      method: 'POST',
      token,
      body: {
        type,
        category,
        frame: isPet ? frame : 'paw',
        price: isAdopt || !price ? null : Number(price)
      }
    })
      .then((q) => {
        if (!cancelled) setQuote(q);
      })
      .catch((e) => {
        if (!cancelled) setQuoteError(e instanceof Error ? e.message : 'Үнэ тооцоолж чадсангүй');
      });
    return () => {
      cancelled = true;
    };
  }, [stepName, token, type, category, frame, price, isPet, isAdopt]);

  const validate = (): string => {
    if (stepName === 'Төрөл' && !category) return 'Ангиллаа сонгоно уу';
    if (stepName === 'Мэдээлэл') {
      if (title.trim().length < 3) return 'Гарчиг 3-аас дээш тэмдэгттэй байна';
      if (!isAdopt && type !== 'service' && !price && !(type === 'product' && attrs.negotiable)) return 'Үнээ оруулна уу';
      if (!district) return 'Дүүргээ сонгоно уу';
      if (!PHONE_REGEX.test(contactPhone)) return 'Холбоо барих утас 8 оронтой байна';
    }
    if (stepName === 'Зураг' && isPet && images.length < 1) return 'Амьтныхаа дор хаяж 1 бодит зургийг оруулна уу';
    return '';
  };

  const next = () => {
    const msg = validate();
    setError(msg);
    if (!msg) setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const submit = async () => {
    setError('');
    setSubmitting(true);
    const ageMonths = ageValue ? Number(ageValue) * (ageUnit === 'year' ? 12 : 1) : null;
    try {
      const d = await api<CreateResult>('/listings', {
        method: 'POST',
        token,
        body: {
          type,
          category,
          animal: isPet ? animal : null,
          title: title.trim(),
          description: description.trim(),
          breed: isPet ? breed.trim() || null : null,
          ageMonths: isPet ? ageMonths : null,
          gender: isPet && gender ? gender : null,
          vaccinated: isPet && vaccinated,
          hasDocuments: isPet && hasDocuments,
          price: isAdopt || !price ? null : Number(price),
          district,
          contactPhone,
          frame: isPet ? frame : 'paw',
          images: images.map((i) => i.publicId),
          attrs: isPet ? undefined : attrs
        }
      });
      setResult(d);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа гарлаа');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-10">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf-soft text-leaf">
            <CheckIcon size={32} />
          </span>
          <h1 className="text-3xl font-black text-brown">Хүсэлт илгээгдлээ!</h1>
          {result.firstFree && (
            <p className="rounded-2xl bg-leaf-soft px-4 py-2 font-black text-leaf">Таны анхны зарыг үнэгүй байршууллаа</p>
          )}
          <p className="font-bold text-brown-muted">
            {result.payment
              ? 'Доорх данс руу төлбөрөө шилжүүлнэ үү. Админ төлбөр болон зарыг шалгаад баталмагц нийтлэгдэнэ.'
              : 'Админ таны зарыг шалгаад баталмагц нийтлэгдэнэ.'}
          </p>
        </div>
        {result.payment && (
          <div className="rounded-[28px] bg-white p-6 shadow-card">
            <PaymentInfo payment={result.payment} bank={result.bank} />
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/zar/${result.listing.id}`} className="nz-btn-ghost">
            Зараа харах
          </Link>
          <button type="button" className="nz-btn-ghost" onClick={onNew}>
            Шинэ зар оруулах
          </button>
          <Link href="/minii-zaruud" className="nz-btn-primary">
            Миний зарууд
          </Link>
        </div>
      </div>
    );
  }

  const cover = images[0] ? thumb(images[0].url, 500) : null;
  const days = meta?.prices.days ?? 30;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-brown">Зар оруулах</h1>
        <p className="font-bold text-brown-muted">
          {meta
            ? type === 'pet'
              ? `Амьтны зар ${days} хоног · ${formatPrice(meta.prices.listing)} хүртэл · Үрчлүүлэх зар үнэгүй · Анхны зар үнэгүй`
              : `${TYPE_LABELS[type]} ${days} хоног · ${formatPrice(type === 'product' ? meta.prices.product : meta.prices.service)} · Анхны зар үнэгүй`
            : ''}
        </p>
      </div>

      <Link
        href="/alga-bolson/shine"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-dashed border-coral bg-coral-soft px-5 py-4 transition hover:border-berry"
      >
        <span className="flex flex-col">
          <span className="font-black text-brown">Амьтан алга болсон эсвэл олсон уу?</span>
          <span className="text-sm font-bold text-brown-muted">Алга болсон / олдсон амьтны зар үргэлж үнэгүй, шууд нийтлэгдэнэ.</span>
        </span>
        <span className="font-black text-berry-dark">Үнэгүй мэдээлэх →</span>
      </Link>

      <ol className="flex flex-wrap gap-2" aria-label="Алхмууд">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-black ${
              i === step ? 'bg-brown text-white' : i < step ? 'bg-leaf-soft text-leaf' : 'bg-white text-brown-muted'
            }`}
          >
            <span>{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-5 rounded-[30px] bg-white p-6 shadow-card sm:p-8">
        {stepName === 'Төрөл' && (
          <>
            <div className="flex flex-col gap-2.5">
              <span className="text-[15px] font-black">Юу зарах вэ?</span>
              <div className="grid grid-cols-3 gap-3">
                {(['pet', 'product', 'service'] as ListingType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => changeType(t)}
                    aria-pressed={type === t}
                    className={`flex flex-col items-center gap-2 rounded-3xl border-2 p-4 font-black transition ${
                      type === t ? 'border-berry bg-coral-soft' : 'border-line bg-white hover:border-peach'
                    }`}
                  >
                    <PawIcon size={28} className={type === t ? 'text-berry' : 'text-peach'} />
                    {TYPE_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-[15px] font-black">{isPet ? 'Зарын төрөл' : 'Ангилал'}</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(CATEGORY_LABELS[type]).map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setCategory(id)} className={`nz-chip ${category === id ? 'nz-chip-active' : ''}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {isPet && (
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
            )}
          </>
        )}

        {stepName === 'Мэдээлэл' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {isAdopt && (
              <div className="rounded-2xl bg-gold-pale px-4 py-3 text-sm font-bold text-brown sm:col-span-2">
                Үрчлүүлэх зар үнэгүй. Тайлбартаа үнэ, төлбөр бичсэн зарыг админ татгалзана. Нэг хүн зэрэг 3 хүртэл үрчлүүлэх зартай байх боломжтой.
              </div>
            )}
            <label className="nz-label sm:col-span-2">
              {type === 'service' ? 'Байгууллагын нэр' : type === 'product' ? 'Барааны нэр' : 'Гарчиг'}
              <input
                className="nz-input"
                maxLength={80}
                autoComplete="off"
                placeholder={
                  isPet ? 'Жишээ нь: Голден ретривер гөлөг' : type === 'service' ? 'Жишээ нь: Пав Грүүминг салон' : 'Жишээ нь: Нохойн хуурай тэжээл 3кг'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            {isPet && (
              <>
                <label className="nz-label">
                  Үүлдэр
                  <input className="nz-input" maxLength={60} autoComplete="off" placeholder="Мэдэхгүй бол хоосон" value={breed} onChange={(e) => setBreed(e.target.value)} />
                </label>
                <div className="nz-label">
                  Нас
                  <div className="flex gap-2">
                    <label className="flex-1">
                      <span className="sr-only-nz">Насны тоо</span>
                      <input className="nz-input" inputMode="numeric" autoComplete="off" value={ageValue} onChange={(e) => setAgeValue(e.target.value.replace(/\D/g, '').slice(0, 3))} />
                    </label>
                    <label>
                      <span className="sr-only-nz">Нэгж</span>
                      <select className="nz-input" value={ageUnit} onChange={(e) => setAgeUnit(e.target.value as 'month' | 'year')}>
                        <option value="month">сар</option>
                        <option value="year">нас</option>
                      </select>
                    </label>
                  </div>
                </div>
                <label className="nz-label">
                  Хүйс
                  <select className="nz-input" value={gender} onChange={(e) => setGender(e.target.value as '' | 'male' | 'female')}>
                    <option value="">Сонгоогүй</option>
                    <option value="male">Эр</option>
                    <option value="female">Эм</option>
                  </select>
                </label>
                <div className="flex flex-col justify-end gap-2.5 pb-1">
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
                {type === 'service' ? 'Үнэ (₮-аас эхэлнэ, заавал биш)' : 'Үнэ (₮)'}
                <input className="nz-input" inputMode="numeric" autoComplete="off" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} />
              </label>
            )}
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
            {type === 'product' && <ProductAttrFields value={attrs} onChange={setAttrs} />}
            {type === 'service' && <ServiceAttrFields value={attrs} onChange={setAttrs} />}
            <label className="nz-label sm:col-span-2">
              Тайлбар
              <textarea
                className="nz-input min-h-[140px]"
                maxLength={3000}
                autoComplete="off"
                placeholder={isPet ? 'Зан төлөв, хооллолт, эрүүл мэнд, яагаад зарж/үрчлүүлж байгаа гэх мэт' : 'Дэлгэрэнгүй мэдээлэл'}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>
        )}

        {stepName === 'Зураг' && (
          <div className="flex flex-col gap-3">
            <p className="font-bold text-brown-muted">
              {isPet
                ? `Амьтныхаа бодит, тод зургийг оруулна уу (хамгийн ихдээ ${MAX_IMAGES}). Эхний зураг нь нүүр зураг болж frame дотор харагдана.`
                : `Зургаа оруулна уу (заавал биш, хамгийн ихдээ ${MAX_IMAGES}).`}
            </p>
            <ImageUploader value={images} onChange={setImages} />
          </div>
        )}

        {stepName === 'Frame' && (
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="text-lg font-black">Үнэгүй frame</h2>
              <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
                {FREE_FRAMES.map((f) => (
                  <FrameOption key={f} frame={f} cover={cover} selected={frame === f} onSelect={() => setFrame(f)} priceLabel="Үнэгүй" />
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-black">Төлбөртэй frame · гялалзаж, эхэнд харагдана</h2>
              <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
                {PAID_FRAMES.map((f) => (
                  <FrameOption
                    key={f}
                    frame={f}
                    cover={cover}
                    selected={frame === f}
                    onSelect={() => setFrame(f)}
                    priceLabel={meta ? `+${formatPrice(Number(meta.prices.frames[f] || 0))}` : ''}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {stepName === 'Төлбөр' && (
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-black">Шалгаад нийтлэх</h2>
            <div className="flex flex-wrap items-center gap-5">
              {isPet && (
                <div className="w-40">
                  <PetFrame frame={frame} src={cover} alt={title} compact />
                </div>
              )}
              <div className="flex flex-col gap-1">
                <span className="text-xl font-black">{title}</span>
                <span className="font-bold text-brown-muted">
                  {CATEGORY_LABELS[type][category]} · {district}
                </span>
                {!isAdopt && price && <span className="font-black text-berry-dark">{formatPrice(Number(price))}</span>}
              </div>
            </div>

            {quote ? (
              <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-line p-4 font-bold">
                {quote.firstFree && (
                  <p className="mb-1 flex items-center gap-2 rounded-xl bg-leaf-soft px-3 py-2 text-sm font-black text-leaf">
                    <CheckIcon size={18} />
                    Таны анхны зар үнэгүй!
                  </p>
                )}
                {quote.breakdown.length === 0 && (
                  <div className="flex justify-between gap-3">
                    <span className="text-brown-muted">
                      {TYPE_LABELS[type]} байршуулах ({days} хоног)
                    </span>
                    <span>Үнэгүй</span>
                  </div>
                )}
                {quote.breakdown.map((b) => (
                  <div key={b.label} className="flex justify-between gap-3">
                    <span className="text-brown-muted">{b.label}</span>
                    <span>{b.amount ? formatPrice(b.amount) : 'Үнэгүй'}</span>
                  </div>
                ))}
                <div className="mt-1 flex justify-between border-t-2 border-line pt-2 text-lg font-black">
                  <span>Нийт</span>
                  <span className="text-berry-dark">{quote.amount ? formatPrice(quote.amount) : 'Үнэгүй'}</span>
                </div>
              </div>
            ) : quoteError ? (
              <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{quoteError}</p>
            ) : (
              <p className="font-bold text-brown-muted">Үнэ тооцоолж байна...</p>
            )}

            <p className="text-sm font-bold text-brown-muted">
              Таны зар админы шалгалтын дараа нийтлэгдэнэ. Илгээх товч дарснаар та{' '}
              <Link href="/duren" className="underline">
                амьтны эрхийн дүрэм
              </Link>
              -ийг зөвшөөрч байна.
            </p>
          </div>
        )}

        {error && <p className="rounded-2xl bg-coral-soft px-4 py-3 font-bold text-berry-dark">{error}</p>}

        <div className="flex justify-between gap-3">
          <button type="button" className="nz-btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            ← Буцах
          </button>
          {step < steps.length - 1 ? (
            <button type="button" className="nz-btn-dark" onClick={next}>
              Үргэлжлүүлэх →
            </button>
          ) : (
            <button type="button" className="nz-btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? 'Илгээж байна...' : 'Хүсэлт илгээх'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FrameOption({
  frame,
  cover,
  selected,
  onSelect,
  priceLabel
}: {
  frame: Frame;
  cover: string | null;
  selected: boolean;
  onSelect: () => void;
  priceLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex flex-col items-center gap-2 rounded-3xl border-2 p-4 pt-6 transition ${
        selected ? 'border-berry bg-coral-soft' : 'border-line bg-white hover:border-peach'
      }`}
    >
      <PetFrame frame={frame} src={cover} alt={FRAME_LABELS[frame]} compact />
      <span className="text-sm font-black">{FRAME_LABELS[frame]}</span>
      <span className="text-xs font-bold text-brown-muted">{priceLabel}</span>
    </button>
  );
}

/**
 * Формыг бүрэн шинээр эхлүүлэх: key өөрчлөгдөхөд React Wizard-ийг шинээр үүсгэнэ.
 * URL-ийн ?new= утга өөрчлөгдөх (header-ийн "Зар оруулах") эсвэл "Шинэ зар оруулах" товч дарахад цэвэрлэгдэнэ.
 */
function WizardHost() {
  const sp = useSearchParams();
  const [resetCount, setResetCount] = useState(0);
  const formKey = `${sp.get('new') ?? ''}-${resetCount}`;
  return (
    <Wizard
      key={formKey}
      onNew={() => {
        setResetCount((n) => n + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
}

export default function CreateListingPage() {
  return (
    <RequireAuth>
      <Suspense fallback={null}>
        <WizardHost />
      </Suspense>
    </RequireAuth>
  );
}