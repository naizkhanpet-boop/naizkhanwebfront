import Image from 'next/image';
import Link from 'next/link';

const LINKS = [
  { href: '/zaruud', label: 'Зарууд' },
  { href: '/urchleh', label: 'Үрчлэх' },
  { href: '/alga-bolson', label: 'Алга болсон' },
  { href: '/baraa', label: 'Бараа' },
  { href: '/uilchilgee', label: 'Үйлчилгээ' },
  { href: '/duren', label: 'Амьтны эрхийн дүрэм' }
];

// Холбоо барих мэдээллээ энд солино
const CONTACT = {
  facebook: 'https://facebook.com/naizkhan.shop',
  email: 'naizkhanpet@gmail.com'
};

export default function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <Link href="/" aria-label="Naizkhan нүүр хуудас">
            <Image src="/logo.png" alt="Naizkhan" width={90} height={60} className="h-14 w-auto object-contain" />
          </Link>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-extrabold" aria-label="Доод цэс">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-berry">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-line pt-5 text-sm font-bold text-brown-muted">
          <span>Naizkhan нь зөвхөн зар байршуулах платформ. Худалдааны асуудалд хариуцлага хүлээхгүй.</span>
          <span className="flex flex-wrap items-center gap-4">
            <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-berry">
              Facebook
            </a>
            <a href={`mailto:${CONTACT.email}`} className="hover:text-berry">
              {CONTACT.email}
            </a>
            <span>© {new Date().getFullYear()} Naizkhan.shop</span>
          </span>
        </div>
      </div>
    </footer>
  );
}