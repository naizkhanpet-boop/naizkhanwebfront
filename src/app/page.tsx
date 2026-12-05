import Image from 'next/image';
import Link from 'next/link';
import type { Listing, LostFound, Paged } from '@/lib/types';
import { safeGet, thumb } from '@/lib/api';
import { ANIMAL_LABELS, formatDate } from '@/lib/labels';
import ListingCard from '@/components/ListingCard';
import { CategoryIcon, HeartIcon, PawIcon, PinIcon, SearchIcon } from '@/components/Icons';
import { DISTRICTS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

const SECTIONS = [
  { href: '/zaruud?category=sale', title: 'Зарна', text: 'Гөлөг, зулзага, бүх төрлийн амьтан', bg: 'bg-peach-soft', icon: 'bg-peach' },
  { href: '/zaruud?category=adopt', title: 'Үрчлүүлнэ', text: 'Үнэгүй, шинэ гэр хайж буй найзууд', bg: 'bg-coral-soft', icon: 'bg-coral' },
  { href: '/alga-bolson', title: 'Алга болсон', text: 'Төөрсөн найзаа хайх, олсноо мэдэгдэх', bg: 'bg-coral-pale', icon: 'bg-berry' },
  { href: '/baraa', title: 'Бараа', text: 'Тэжээл, тоглоом, гэр, хувцас', bg: 'bg-leaf-soft', icon: 'bg-leaf-mid' },
  { href: '/uilchilgee', title: 'Үйлчилгээ', text: 'Эмнэлэг, үс засалт, буудал', bg: 'bg-sky-soft', icon: 'bg-[#6D9FD0]' }
];

const ANIMAL_CHIPS = [
  { id: 'dog', color: 'text-peach' },
  { id: 'cat', color: 'text-[#B8AFA8]' },
  { id: 'bird', color: 'text-[#9CC9E8]' },
  { id: 'fish', color: 'text-[#8FD0B0]' },
  { id: 'rodent', color: 'text-[#F6A5A0]' }
];

const SERVICES = [
  { cat: 'vet', title: 'Мал эмнэлэг', text: 'Үзлэг, вакцин, яаралтай' },
  { cat: 'groom', title: 'Үс засалт, угаалга', text: 'Гоо сайхан, арчилгаа' },
  { cat: 'hotel', title: 'Амьтны буудал', text: 'Аялахдаа найзаа үлдээх' },
  { cat: 'train', title: 'Сургалт, алхуулах', text: 'Дасгалжуулагч, асрагч' }
];

export default async function HomePage() {
  const [featured, lost, meta] = await Promise.all([
    safeGet<{ items: Listing[] }>('/listings/featured?limit=8'),
    safeGet<Paged<LostFound>>('/lost-found?limit=3'),
    safeGet<{ prices: { listing: number; days: number } }>('/meta')
  ]);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-10 px-4 pb-10 pt-12 sm:px-6">
        <div className="flex min-w-[300px] flex-[1_1_480px] flex-col gap-5">
          <span className="self-start rounded-full bg-coral-soft px-4 py-1.5 text-sm font-extrabold text-berry-dark">Монголын тэжээвэр амьтдын гэр</span>
          <h1 className="text-5xl font-black leading-[1.08] tracking-tight text-brown sm:text-6xl">
            Шинэ найзаа
            <br />
            эндээс ол
          </h1>
          <p className="max-w-xl text-lg font-bold leading-relaxed text-brown-muted">
            Нохой, муур болон бүх төрлийн тэжээвэр амьтныг зарах, үрчлэх, алга болсон найзаа хайх, амьтдын бараа, үйлчилгээ бүгд нэг дор.
          </p>
          <form action="/zaruud" className="flex flex-wrap gap-2 rounded-3xl bg-white p-2.5 shadow-soft">
            <label className="flex min-h-[52px] flex-[1_1_200px] items-center gap-2.5 rounded-2xl bg-cream px-4">
              <SearchIcon className="text-brown-muted" />
              <span className="sr-only-nz">Хайх үг</span>
              <input name="q" placeholder="Голден, мэйн кун, тэжээл..." className="w-full bg-transparent text-base font-bold outline-none" />
            </label>
            <label className="flex min-h-[52px] flex-[0_1_180px] items-center gap-2 rounded-2xl bg-cream px-4">
              <PinIcon size={20} className="text-brown-muted" />
              <span className="sr-only-nz">Дүүрэг</span>
              <select name="district" className="w-full bg-transparent text-base font-bold outline-none" defaultValue="">
                <option value="">Бүх дүүрэг</option>
                {DISTRICTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="nz-btn-dark min-h-[52px] rounded-2xl px-7">
              Хайх
            </button>
          </form>
          <div className="flex flex-wrap gap-2.5">
            {ANIMAL_CHIPS.map((a) => (
              <Link key={a.id} href={`/zaruud?animal=${a.id}`} className="nz-chip">
                <PawIcon size={18} className={a.color} />
                {ANIMAL_LABELS[a.id]}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex flex-[1_1_340px] justify-center">
          <div className="nz-bob relative aspect-square w-full max-w-[400px]">
            <div className="absolute inset-0 rounded-full bg-[#FFE3D2]" />
            <div className="absolute inset-[22px] overflow-hidden rounded-full border-[10px] border-white bg-white">
              <Image src="/logo.png" alt="Инээж буй нохой, муур" fill priority sizes="400px" className="scale-[1.6] object-cover" style={{ transformOrigin: '48% 22%' }} />
            </div>
            <HeartIcon size={54} className="absolute right-5 top-2.5 text-coral" />
            <PawIcon size={56} className="absolute bottom-3.5 left-1.5 -rotate-[20deg] text-brown" />
          </div>
        </div>
      </section>

      {/* Хэсгүүд */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {SECTIONS.map((s) => (
            <Link key={s.href} href={s.href} className={`flex flex-col gap-2 rounded-3xl p-5 transition hover:-translate-y-1 ${s.bg}`}>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${s.icon}`}>
                <PawIcon size={24} />
              </span>
              <span className="text-lg font-black text-brown">{s.title}</span>
              <span className="text-sm font-bold text-brown-muted">{s.text}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Онцлох */}
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pb-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-black text-brown">Онцлох зарууд</h2>
            <p className="font-bold text-brown-muted">Гялалзсан frame-тэй зарууд хамгийн түрүүнд харагдана</p>
          </div>
          <Link href="/zaruud" className="font-black text-berry-dark">
            Бүгдийг харах →
          </Link>
        </div>
        {featured && featured.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featured.items.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-[26px] bg-white px-6 py-12 text-center">
            <PawIcon size={48} className="text-peach" />
            <p className="text-lg font-black text-brown">Анхны зараа оруулаарай</p>
            <Link href="/zar-oruulah" className="nz-btn-primary">
              Зар оруулах
            </Link>
          </div>
        )}
      </section>

      {/* Алга болсон */}
      <section className="bg-coral-pale py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-black text-brown">Алга болсон найзууд</h2>
              <p className="font-bold text-brown-muted">Харсан бол эзэнд нь мэдэгдээрэй. Алга болсон зар үргэлж үнэгүй.</p>
            </div>
            <Link href="/alga-bolson/shine" className="nz-btn-primary">
              Алга болсон зар оруулах
            </Link>
          </div>
          {lost && lost.items.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {lost.items.map((x) => (
                <Link key={x.id} href={`/alga-bolson/${x.id}`} className="flex items-center gap-4 rounded-3xl bg-white p-3.5 transition hover:-translate-y-1">
                  <div
                    className={`relative h-28 w-28 shrink-0 overflow-hidden rounded-[22px] border-[6px] ${
                      x.kind === 'lost' ? 'nz-lost border-berry' : 'border-leaf-mid'
                    }`}
                  >
                    {x.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb(x.imageUrl, 300) || ''} alt={x.petName || 'Амьтан'} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-sand text-peach">
                        <PawIcon size={36} />
                      </div>
                    )}
                    <span
                      className={`absolute inset-x-0 bottom-0 py-0.5 text-center text-[10px] font-black text-white ${x.kind === 'lost' ? 'bg-berry' : 'bg-leaf'}`}
                    >
                      {x.kind === 'lost' ? 'АЛГА БОЛСОН' : 'ОЛДСОН'}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-lg font-black">
                      {x.petName || ANIMAL_LABELS[x.animal]} · {ANIMAL_LABELS[x.animal]}
                    </span>
                    <span className="line-clamp-1 text-sm font-bold text-brown-muted">
                      {x.district}, {x.locationText}
                    </span>
                    <span className="text-sm font-bold text-brown-muted">{formatDate(x.eventDate)}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-3xl bg-white p-6 text-center font-bold text-brown-muted">Одоогоор алга болсон зар алга. Бүх найзууд гэртээ байна!</p>
          )}
        </div>
      </section>

      {/* Үйлчилгээ */}
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-14 sm:px-6">
        <div>
          <h2 className="text-3xl font-black text-brown">Найзуудад зориулсан үйлчилгээ</h2>
          <p className="font-bold text-brown-muted">Ойролцоох мэргэжилтнүүдийг нэг дороос ол</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <Link
              key={s.cat}
              href={`/uilchilgee?category=${s.cat}`}
              className="flex items-center gap-3.5 rounded-3xl border-2 border-line bg-white p-5 transition hover:-translate-y-1"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sand p-3 text-brown">
                <CategoryIcon category={s.cat} size={28} />
              </span>
              <span className="flex flex-col">
                <span className="text-[17px] font-black">{s.title}</span>
                <span className="text-sm font-bold text-brown-muted">{s.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="relative flex flex-wrap items-center justify-between gap-7 overflow-hidden rounded-[36px] bg-brown p-8 sm:p-11">
          <PawIcon size={180} className="absolute -bottom-10 -right-8 -rotate-[20deg] text-[#7E4A2C]" />
          <div className="relative flex max-w-xl flex-col gap-2.5">
            <h2 className="text-3xl font-black text-[#FFF6E9] sm:text-4xl">Найзаа шинэ гэрт нь хүргэе</h2>
            <p className="text-[17px] font-bold leading-relaxed text-[#F4E2CF]">
              Нэг зар {meta?.prices.days ?? 30} хоногийн турш {meta ? `${meta.prices.listing.toLocaleString('en-US')}₮` : '5,000₮'}. Хөөрхөн frame
              сонгоод, зургаа оруулаад, хэдхэн минутад нийтэл.
            </p>
          </div>
          <Link href="/zar-oruulah" className="relative rounded-full bg-peach px-7 py-4 text-lg font-black text-[#4A2512]">
            Зар оруулах
          </Link>
        </div>
      </section>
    </div>
  );
}
