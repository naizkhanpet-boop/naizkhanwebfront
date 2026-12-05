import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Амьтны эрхийн дүрэм' };

// ⚠️ Энэ бол эхлэлийн загвар. Хуульч эсвэл амьтны эрхийн байгууллагатай зөвлөлдөж эцэслээрэй.
const RULES = [
  '8 долоо хоногоос доош насны гөлөг, зулзага зарахыг хориглоно.',
  'Амьтны бодит, шинэ зургийг оруулна. Интернэтээс авсан зураг ашиглахыг хориглоно.',
  'Вакцин, эрүүл мэндийн мэдээллийг үнэн зөв бичнэ.',
  'Өвчтэй, гэмтэлтэй амьтныг нууж зарахыг хориглоно.',
  'Ан агнуурын, ховор, хууль бусаар барьсан амьтан зарахыг хориглоно.',
  'Нэг амьтныг олон зараар давтан оруулахгүй.',
  'Худалдан авагч амьтныг биечлэн үзэхээс өмнө урьдчилгаа мөнгө нэхэхгүй байхыг зөвлөж байна.',
  'Дүрэм зөрчсөн зарыг урьдчилан мэдэгдэлгүйгээр устгаж, бүртгэлийг хаах эрхтэй.'
];

export default function Page() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black text-brown sm:text-4xl">Амьтны эрхийн дүрэм</h1>
      <p className="font-bold text-brown-muted">Naizkhan.love нь амьтдад ээлтэй, итгэлтэй орчин байхыг зорьдог. Зар оруулахдаа дараах дүрмийг дагана уу.</p>
      <ol className="flex flex-col gap-3">
        {RULES.map((r, i) => (
          <li key={r} className="flex gap-4 rounded-3xl bg-white p-5 shadow-card">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-peach font-black text-white">{i + 1}</span>
            <span className="font-bold leading-relaxed">{r}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
