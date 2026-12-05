import Image from 'next/image';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-4 py-8 sm:px-6">
        <Image src="/logo.png" alt="Naizkhan.love" width={90} height={60} className="h-14 w-auto object-contain" />
        <nav className="flex flex-wrap gap-5 text-[15px] font-extrabold" aria-label="Доод цэс">
          <Link href="/zaruud" className="hover:text-berry">
            Зарууд
          </Link>
          <Link href="/alga-bolson" className="hover:text-berry">
            Алга болсон
          </Link>
          <Link href="/duren" className="hover:text-berry">
            Амьтны эрхийн дүрэм
          </Link>
        </nav>
        <span className="text-sm font-bold text-brown-muted">© {new Date().getFullYear()} Naizkhan.love</span>
      </div>
    </footer>
  );
}
