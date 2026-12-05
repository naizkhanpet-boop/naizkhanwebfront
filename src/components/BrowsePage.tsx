import Link from 'next/link';
import { Suspense } from 'react';
import type { Listing, ListingType, Paged } from '@/lib/types';
import { safeGet } from '@/lib/api';
import { TYPE_PATHS } from '@/lib/labels';
import ListingCard from './ListingCard';
import FilterBar, { SortSelect } from './FilterBar';
import Pagination from './Pagination';
import { PawIcon } from './Icons';

type SP = Record<string, string | string[] | undefined>;

const HEROES: Record<ListingType, { title: string; text: string; bg: string; cta: string }> = {
  pet: { title: 'Бүх зарууд', text: 'Шинэ найзаа олоорой. Гялалзсан frame-тэй зарууд эхэнд харагдана.', bg: 'bg-peach-soft', cta: 'Зар оруулах' },
  product: { title: 'Найзуудад зориулсан бараа', text: 'Тэжээл, тоглоом, ор, хувцас, арчилгаа. Худалдагчтай шууд холбогдоно.', bg: 'bg-leaf-soft', cta: 'Бараа зарах' },
  service: { title: 'Бүх үйлчилгээ нэг дор', text: 'Мал эмнэлэг, үс засалт, буудал, сургалт. Ойролцоох мэргэжилтнээ олоорой.', bg: 'bg-sky-soft', cta: 'Үйлчилгээгээ бүртгүүлэх' }
};

export default async function BrowsePage({ type, searchParams }: { type: ListingType; searchParams: SP }) {
  const params: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(searchParams)) params[k] = Array.isArray(v) ? v[0] : v;

  const qs = new URLSearchParams({ type });
  for (const k of ['category', 'animal', 'district', 'minPrice', 'maxPrice', 'vaccinated', 'documents', 'delivery', 'sort', 'page', 'q']) {
    if (params[k]) qs.set(k, params[k] as string);
  }
  const data = await safeGet<Paged<Listing>>(`/listings?${qs.toString()}`);
  const hero = HEROES[type];
  const isAdoptView = type === 'pet' && params.category === 'adopt';

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6">
      <section className={`flex flex-wrap items-center justify-between gap-5 rounded-[30px] ${hero.bg} p-7 sm:p-8`}>
        <div className="flex max-w-2xl flex-col gap-2">
          <div className="text-sm font-bold text-brown-muted">
            <Link href="/" className="hover:text-berry">
              Нүүр
            </Link>{' '}
            / {isAdoptView ? 'Үрчлэх' : hero.title}
          </div>
          <h1 className="text-3xl font-black text-brown sm:text-4xl">{isAdoptView ? 'Шинэ гэр хайж буй найзууд' : hero.title}</h1>
          <p className="text-base font-bold text-brown-muted">
            {isAdoptView ? 'Эдгээр найзууд үнэгүй, хайраар дүүрэн гэр хайж байна.' : hero.text}
          </p>
        </div>
        <Link href={`/zar-oruulah?type=${type}`} className="nz-btn-dark">
          {hero.cta}
        </Link>
      </section>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Suspense fallback={<div className="h-96 w-full rounded-[26px] bg-white lg:max-w-[290px]" />}>
          <FilterBar type={type} />
        </Suspense>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-base font-extrabold text-brown-muted">{data ? `${data.total} зар олдлоо` : 'Зар ачаалж чадсангүй'}</p>
            <Suspense fallback={null}>
              <SortSelect />
            </Suspense>
          </div>

          {data && data.items.length > 0 ? (
            <div className={`grid gap-5 ${type === 'pet' ? 'grid-cols-2 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'}`}>
              {data.items.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-[26px] bg-white px-6 py-14 text-center">
              <PawIcon size={56} className="text-peach" />
              <p className="text-xl font-black text-brown">{data ? 'Одоогоор зар алга' : 'Сервертэй холбогдож чадсангүй'}</p>
              <p className="font-bold text-brown-muted">{data ? 'Шүүлтүүрээ өөрчлөөд үзээрэй, эсвэл анхны зараа оруулаарай.' : 'Түр хүлээгээд дахин оролдоно уу.'}</p>
            </div>
          )}

          {data && <Pagination page={data.page} pages={data.pages} basePath={TYPE_PATHS[type]} params={params} />}
        </div>
      </div>
    </div>
  );
}
