import type { Frame } from '@/lib/types';
import { HeartIcon, PawIcon, StarIcon } from './Icons';

interface Props {
  frame: Frame;
  src: string | null;
  alt: string;
  /** Жижиг карт дээр чимэглэлийг багасгана */
  compact?: boolean;
  className?: string;
}

// Зүрх хэлбэрийн mask — хэмжээнээс үл хамааран сунана
const HEART_MASK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 172 160" preserveAspectRatio="none"><path d="M86 159 C34 120 0 86 0 52 C0 21 21 0 47 0 C67 0 79 10 86 24 C93 10 105 0 125 0 C151 0 172 21 172 52 C172 86 138 120 86 159 Z"/></svg>'
)}")`;

function Photo({ src, alt }: { src: string | null; alt: string }) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-sand text-peach">
        <PawIcon size={56} />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />;
}

/**
 * Гялбаа: эцэг элементийг бүтэн бүрхэх давхарга, дунд нь налуу гэрлийн зурвас.
 * translateX(-100% → 100%) нь өөрийн өргөнөөр (= frame-ийн өргөн) хөдөлдөг тул
 * ямар ч хэмжээнд зурвас бүрэн гадагш гарч алга болно. Эцэг нь overflow-hidden байх ёстой.
 */
const Sweep = ({ delay = '0s', tint = 'rgba(255,255,255,0.75)' }: { delay?: string; tint?: string }) => (
  <div
    aria-hidden="true"
    className="nz-sweep pointer-events-none absolute inset-0"
    style={{
      background: `linear-gradient(105deg, rgba(255,255,255,0) 42%, ${tint} 50%, rgba(255,255,255,0) 58%)`,
      animationDelay: delay
    }}
  />
);

/**
 * Зургийг сонгосон frame-ээр хүрээлнэ. Эцэг элемент нь өргөнийг өгнө, энэ нь квадрат.
 * Үнэгүй: paw, heart, cloud, ears, flower. Төлбөртэй (хөдөлгөөнтэй): gold, stars, rainbow, hearts, vip.
 * Root нь container (inline-size) тул хөдөлгөөн cqw нэгжээр frame-ийн хэмжээнд тохирно.
 */
export default function PetFrame({ frame, src, alt, compact = false, className = '' }: Props) {
  const deco = compact ? 0.8 : 1;
  const px = (n: number) => Math.round(n * deco);

  return (
    <div className={`relative aspect-square w-full [container-type:inline-size] ${className}`}>
      {frame === 'paw' && (
        <>
          <div className="absolute inset-0 overflow-hidden rounded-[24px] border-[8px] border-peach bg-white">
            <Photo src={src} alt={alt} />
          </div>
          <PawIcon size={px(30)} className="absolute -left-2.5 -top-2.5 -rotate-[25deg] text-brown" />
          <PawIcon size={px(24)} className="absolute -right-2 -top-2 rotate-[25deg] text-brown" />
          <PawIcon size={px(26)} className="absolute -bottom-2.5 -right-2.5 rotate-[160deg] text-brown" />
        </>
      )}

      {frame === 'heart' && (
        <>
          <svg viewBox="-8 -8 216 216" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path
              d="M100 185 C40 140 0 100 0 60 C0 25 25 0 55 0 C78 0 92 12 100 28 C108 12 122 0 145 0 C175 0 200 25 200 60 C200 100 160 140 100 185 Z"
              fill="#EF7F7A"
            />
          </svg>
          <div
            className="absolute overflow-hidden bg-white"
            style={{
              left: '7%',
              top: '6.5%',
              width: '86%',
              height: '80%',
              WebkitMaskImage: HEART_MASK,
              maskImage: HEART_MASK,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat'
            }}
          >
            <Photo src={src} alt={alt} />
          </div>
        </>
      )}

      {frame === 'cloud' && (
        <div
          className="absolute inset-0 overflow-hidden border-[8px] border-sky-mid bg-white"
          style={{ borderRadius: '58% 42% 52% 48% / 46% 56% 44% 54%', boxShadow: '0 5px 0 #C5DCEE' }}
        >
          <Photo src={src} alt={alt} />
        </div>
      )}

      {frame === 'ears' && (
        <>
          {[false, true].map((flip) => (
            <svg
              key={String(flip)}
              viewBox="0 0 40 40"
              width={px(48)}
              height={px(48)}
              aria-hidden="true"
              className={`absolute -top-6 ${flip ? 'right-[8%] -scale-x-100' : 'left-[8%]'}`}
            >
              <path d="M4 38 L14 2 L38 30 Z" fill="#B8AFA8" stroke="#6B3A1F" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M12 32 L16 14 L28 28 Z" fill="#F6B5B0" />
            </svg>
          ))}
          <div className="absolute inset-0 overflow-hidden rounded-[36px] border-[8px] border-[#B8AFA8] bg-white outline outline-[2.5px] outline-brown">
            <Photo src={src} alt={alt} />
          </div>
        </>
      )}

      {frame === 'flower' && (
        <>
          <div className="absolute inset-0 rounded-full border-4 border-dashed border-coral" />
          <div className="absolute inset-[6%] overflow-hidden rounded-full bg-white">
            <Photo src={src} alt={alt} />
          </div>
          {['left-0 top-0', 'bottom-0 right-0'].map((pos) => (
            <svg key={pos} viewBox="0 0 24 24" width={px(36)} height={px(36)} aria-hidden="true" className={`absolute ${pos}`}>
              <g fill="#F6A5A0">
                <circle cx="12" cy="6" r="4" />
                <circle cx="18" cy="10.5" r="4" />
                <circle cx="15.5" cy="17.5" r="4" />
                <circle cx="8.5" cy="17.5" r="4" />
                <circle cx="6" cy="10.5" r="4" />
              </g>
              <circle cx="12" cy="12" r="3.2" fill="#F2B27A" />
            </svg>
          ))}
        </>
      )}

      {frame === 'gold' && (
        <>
          <div className="nz-glow absolute inset-0 overflow-hidden rounded-[24px]">
            <div
              aria-hidden="true"
              className="nz-spin absolute -left-1/4 -top-1/4 h-[150%] w-[150%]"
              style={{ background: 'conic-gradient(#F7D774, #FFF6CF, #E0A93B, #FFF6CF, #F7D774, #C98A1E, #F7D774)' }}
            />
            <div className="absolute inset-2 overflow-hidden rounded-[18px] bg-white">
              <Photo src={src} alt={alt} />
              <Sweep />
            </div>
          </div>
          <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFF6CF] bg-gold-deep px-3 py-0.5 text-xs font-black tracking-wider text-white">
            ТОП
          </span>
        </>
      )}

      {frame === 'stars' && (
        <>
          <div className="nz-glow absolute inset-0 overflow-hidden rounded-[24px] border-[8px] border-gold-pale bg-white">
            <Photo src={src} alt={alt} />
          </div>
          <span className="nz-twinkle absolute -left-2 -top-2.5 text-gold">
            <StarIcon size={px(28)} />
          </span>
          <span className="nz-twinkle absolute -right-2.5 top-[20%] text-gold" style={{ animationDelay: '.6s' }}>
            <StarIcon size={px(20)} />
          </span>
          <span className="nz-twinkle absolute left-[14%] top-[12%] text-white" style={{ animationDelay: '1.1s' }}>
            <StarIcon size={px(16)} />
          </span>
          <span className="nz-twinkle absolute -bottom-2.5 right-[12%] text-gold" style={{ animationDelay: '.3s' }}>
            <StarIcon size={px(24)} />
          </span>
          <span className="nz-twinkle absolute -left-2.5 bottom-[20%] text-gold" style={{ animationDelay: '.9s' }}>
            <StarIcon size={px(15)} />
          </span>
        </>
      )}

      {frame === 'rainbow' && (
        <>
          <div className="absolute inset-0 overflow-hidden rounded-full" style={{ boxShadow: '0 0 22px rgba(214,194,255,0.8)' }}>
            <div
              aria-hidden="true"
              className="nz-spin-slow absolute -left-1/4 -top-1/4 h-[150%] w-[150%]"
              style={{ background: 'conic-gradient(#FFB3B3, #FFD9A0, #FFF3A0, #BDF0C4, #B3D9FF, #D6C2FF, #FFB3B3)' }}
            />
            <div className="absolute inset-2.5 overflow-hidden rounded-full bg-white">
              <Photo src={src} alt={alt} />
            </div>
          </div>
          <span className="nz-twinkle absolute right-[6%] top-[2%] text-[#B3D9FF]" style={{ animationDelay: '.4s' }}>
            <StarIcon size={px(22)} />
          </span>
          <span className="nz-twinkle absolute bottom-[5%] left-[4%] text-[#FFB3B3]" style={{ animationDelay: '1s' }}>
            <StarIcon size={px(18)} />
          </span>
        </>
      )}

      {frame === 'hearts' && (
        <>
          <div className="nz-pulse absolute inset-0 overflow-hidden rounded-[24px] border-[8px] border-[#F6A5A0] bg-white">
            <Photo src={src} alt={alt} />
          </div>
          {[
            { left: '6%', size: 22, delay: '0s', color: 'text-coral' },
            { left: '29%', size: 16, delay: '.8s', color: 'text-white' },
            { left: '50%', size: 26, delay: '1.6s', color: 'text-coral' },
            { left: '73%', size: 18, delay: '2.3s', color: 'text-[#F6A5A0]' },
            { left: '86%', size: 14, delay: '1.2s', color: 'text-white' }
          ].map((h) => (
            <span
              key={h.left}
              aria-hidden="true"
              className={`nz-float pointer-events-none absolute bottom-[8%] ${h.color}`}
              style={{ left: h.left, animationDelay: h.delay }}
            >
              <HeartIcon size={px(h.size)} />
            </span>
          ))}
        </>
      )}

      {frame === 'vip' && (
        <>
          <div className="nz-glow absolute inset-0 overflow-hidden rounded-[24px] border-[8px] border-brown bg-white">
            <Photo src={src} alt={alt} />
            <Sweep delay=".6s" tint="rgba(255,246,207,0.8)" />
            <div className="absolute -right-9 top-4 w-[120px] rotate-45 bg-berry py-0.5 text-center text-xs font-black tracking-[2px] text-white">
              VIP
            </div>
          </div>
          <svg
            viewBox="0 0 24 20"
            width={px(44)}
            height={px(36)}
            aria-hidden="true"
            className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[65%]"
          >
            <path d="M2 18 L4 6 L9 11 L12 2 L15 11 L20 6 L22 18 Z" fill="#F5B83D" stroke="#6B3A1F" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="12" cy="14" r="1.6" fill="#EF7F7A" />
          </svg>
        </>
      )}
    </div>
  );
}