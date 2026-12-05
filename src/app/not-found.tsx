import Link from 'next/link';
import { PawIcon } from '@/components/Icons';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <PawIcon size={72} className="text-peach" />
      <h1 className="text-3xl font-black text-brown">Хуудас олдсонгүй</h1>
      <p className="font-bold text-brown-muted">Энэ найз хаашаа ч юм зугтаачихсан бололтой.</p>
      <Link href="/" className="nz-btn-primary">
        Нүүр хуудас руу
      </Link>
    </div>
  );
}
