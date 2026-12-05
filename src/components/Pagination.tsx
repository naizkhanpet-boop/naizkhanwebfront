import Link from 'next/link';

interface Props {
  page: number;
  pages: number;
  basePath: string;
  params: Record<string, string | undefined>;
}

export default function Pagination({ page, pages, basePath, params }: Props) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== 'page') sp.set(k, v);
    if (p > 1) sp.set('page', String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);

  return (
    <nav aria-label="Хуудаслалт" className="flex flex-wrap justify-center gap-2 pt-4">
      {page > 1 && (
        <Link href={href(page - 1)} className="flex h-11 items-center rounded-2xl border-2 border-line bg-white px-4 font-black">
          ← Өмнөх
        </Link>
      )}
      {nums.map((n) => (
        <Link
          key={n}
          href={href(n)}
          aria-current={n === page ? 'page' : undefined}
          className={`flex h-11 min-w-11 items-center justify-center rounded-2xl px-3 font-black ${
            n === page ? 'bg-brown text-white' : 'border-2 border-line bg-white'
          }`}
        >
          {n}
        </Link>
      ))}
      {page < pages && (
        <Link href={href(page + 1)} className="flex h-11 items-center rounded-2xl border-2 border-line bg-white px-4 font-black">
          Дараах →
        </Link>
      )}
    </nav>
  );
}
