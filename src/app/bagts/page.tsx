import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Багцууд',
  description: 'Дэлгүүр, үйлчилгээний байгууллага, үржүүлэгчид зориулсан сарын багц. Олон зараа хямд байршуулаарай.'
};

// Үнэ өөрчлөх бол backend-ийн src/lib/plans.js-тэй ижил байлгана
const GROUPS = [
  {
    title: 'Дэлгүүр',
    desc: 'Амьтны хоол, хэрэгсэл, тоглоом зардаг дэлгүүрүүдэд',
    plans: [
      { name: 'Эхлэл', price: '19,000₮', perks: ['20 хүртэл идэвхтэй барааны зар', 'Нэг зар ~950₮'] },
      { name: 'Про', price: '39,000₮', perks: ['100 хүртэл барааны зар', '"Баталгаажсан дэлгүүр" тэмдэг', 'Дэлгүүрийн хуудас'], featured: true }
    ]
  },
  {
    title: 'Үйлчилгээ',
    desc: 'Мал эмнэлэг, grooming, амьтны зочид буудал, сургалт',
    plans: [
      { name: 'Суурь', price: '15,000₮', perks: ['Байгууллагын хуудас', '3 үйлчилгээний зар'] },
      { name: 'Про', price: '29,000₮', perks: ['10 үйлчилгээний зар', 'Жагсаалтын эхэнд харагдана', '"Баталгаажсан" тэмдэг'], featured: true }
    ]
  },
  {
    title: 'Үржүүлэгч',
    desc: 'Тогтмол гөлөг, зулзага зардаг үржүүлэгчдэд',
    plans: [{ name: 'Үржүүлэгч', price: '30,000₮', perks: ['10 хүртэл амьтны зар', '"Баталгаат үржүүлэгч" тэмдэг', 'Нэг зар 3,000₮'] }]
  }
];

// Холбоо барих мэдээллээ энд солино
const CONTACT = { facebook: 'https://facebook.com/naizkhan.shop', email: 'naizkhanpet@gmail.com' };

export default function PackagesPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-brown">Сарын багцууд</h1>
        <p className="max-w-2xl text-lg font-bold text-brown-muted">
          Олон зар байршуулдаг бол зар бүрдээ төлөхийн оронд сарын багц аваарай. 3 сараар авбал 10% хямд, 12 сараар авбал 2 сар үнэгүй.
        </p>
      </div>

      {GROUPS.map((g) => (
        <section key={g.title} className="flex flex-col gap-3" aria-labelledby={`g-${g.title}`}>
          <div>
            <h2 id={`g-${g.title}`} className="text-2xl font-black text-brown">
              {g.title}
            </h2>
            <p className="font-bold text-brown-muted">{g.desc}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.plans.map((p) => (
              <div
                key={p.name}
                className={`flex flex-col gap-3 rounded-[26px] bg-white p-6 shadow-card ${'featured' in p && p.featured ? 'border-2 border-berry' : ''}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xl font-black text-brown">{p.name}</span>
                  <span className="text-2xl font-black text-berry-dark">
                    {p.price}
                    <span className="text-sm font-bold text-brown-muted"> /сар</span>
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 font-bold text-brown-ink">
                  {p.perks.map((perk) => (
                    <li key={perk}>✓ {perk}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="flex flex-col gap-3 rounded-[26px] bg-brown p-6 text-white" aria-labelledby="how">
        <h2 id="how" className="text-2xl font-black">
          Хэрхэн авах вэ?
        </h2>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 font-bold text-cream">
          <li>Naizkhan.shop-д утасны дугаараараа бүртгүүлнэ</li>
          <li>Facebook эсвэл имэйлээр бидэнтэй холбогдож багц, хугацаагаа хэлнэ</li>
          <li>Бидний өгсөн данс руу төлбөрөө шилжүүлнэ</li>
          <li>Бид багцыг идэвхжүүлмэгц зараа шууд оруулж эхэлнэ</li>
        </ol>
        <p className="font-bold text-peach">Эхний 10 байгууллагад эхний сар үнэгүй!</p>
        <div className="flex flex-wrap gap-3">
          <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" className="nz-btn bg-white text-brown hover:bg-cream">
            Facebook-ээр бичих
          </a>
          <a href={`mailto:${CONTACT.email}`} className="nz-btn border-2 border-cream text-white hover:bg-white/10">
            {CONTACT.email}
          </a>
          <Link href="/nevtreh" className="nz-btn border-2 border-cream text-white hover:bg-white/10">
            Бүртгүүлэх
          </Link>
        </div>
      </section>
    </div>
  );
}