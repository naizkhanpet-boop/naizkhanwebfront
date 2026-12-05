type P = { className?: string; size?: number };

export function PawIcon({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} fill="currentColor">
      <ellipse cx="12" cy="16" rx="5.5" ry="4.5" />
      <circle cx="5.5" cy="10" r="2.4" />
      <circle cx="9.5" cy="5.5" r="2.4" />
      <circle cx="14.5" cy="5.5" r="2.4" />
      <circle cx="18.5" cy="10" r="2.4" />
    </svg>
  );
}

export function HeartIcon({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 24 22" width={size} height={size} aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 21 C5 16 0 12 0 7 C0 3 3 0 6.5 0 C9 0 11 1.5 12 3.5 C13 1.5 15 0 17.5 0 C21 0 24 3 24 7 C24 12 19 16 12 21 Z" />
    </svg>
  );
}

export function StarIcon({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
    </svg>
  );
}

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function PinIcon({ className, size = 16 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke}>
      <path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

export function SearchIcon({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

export function PlusIcon({ className, size = 18 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke} strokeWidth={3}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function PhoneIcon({ className, size = 18 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke}>
      <path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" />
    </svg>
  );
}

export function EyeIcon({ className, size = 16 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke}>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function CloseIcon({ className, size = 18 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke} strokeWidth={3}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CheckIcon({ className, size = 16 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke} strokeWidth={3.2}>
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

export function MenuIcon({ className, size = 22 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...stroke} strokeWidth={2.8}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/** Бараа / үйлчилгээний ангиллын дүрс */
export function CategoryIcon({ category, size = 72, className }: { category: string; size?: number; className?: string }) {
  const s = { ...stroke, strokeWidth: 1.8 };
  const paths: Record<string, React.ReactNode> = {
    food: (
      <>
        <path d="M3 11h18a9 9 0 0 1-18 0z" />
        <path d="M8 8c0-1.5 1-2.5 2-3.5M13 8c0-1.5 1-2.5 2-3.5" />
      </>
    ),
    toy: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.5 9c5 2 12 2 17 0M3.5 15c5-2 12-2 17 0" />
      </>
    ),
    bed: (
      <>
        <path d="M3 14a9 4 0 0 0 18 0v-1a9 4 0 0 0-18 0z" />
        <path d="M6 12.5a6 2.5 0 0 1 12 0" />
      </>
    ),
    wear: <path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z" />,
    care: (
      <>
        <path d="M10 2h4v4l2 3v12H8V9l2-3z" />
        <path d="M8 13h8" />
      </>
    ),
    aqua: (
      <>
        <path d="M3 12c4-6 11-6 15 0-4 6-11 6-15 0z" />
        <path d="M18 12l3-3v6z" />
      </>
    ),
    vet: (
      <>
        <path d="M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z" />
        <path d="M9 11h6M12 8v6" />
      </>
    ),
    groom: (
      <>
        <circle cx="6" cy="7" r="3" />
        <circle cx="6" cy="17" r="3" />
        <path d="M8.5 8.5L20 18M8.5 15.5L20 6" />
      </>
    ),
    hotel: (
      <>
        <path d="M3 11l9-7 9 7v9H3z" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    train: <path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.1 6.1-.6z" />,
    walk: (
      <>
        <circle cx="12" cy="5" r="2" />
        <path d="M10 22l2-7 3 3v4M9 10l3-2 3 3 3 1M12 8l-1 7" />
      </>
    ),
    other: <circle cx="12" cy="12" r="8" />
  };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} {...s}>
      {paths[category] || paths.other}
    </svg>
  );
}

export const CATEGORY_TONES: Record<string, { bg: string; fg: string }> = {
  food: { bg: 'bg-peach-soft', fg: 'text-[#C47A3C]' },
  toy: { bg: 'bg-coral-soft', fg: 'text-berry' },
  bed: { bg: 'bg-[#F3ECF8]', fg: 'text-[#8A63A8]' },
  wear: { bg: 'bg-sky-soft', fg: 'text-sky' },
  care: { bg: 'bg-leaf-soft', fg: 'text-leaf' },
  aqua: { bg: 'bg-[#E4F4F6]', fg: 'text-[#2C7F8A]' },
  vet: { bg: 'bg-sky-soft', fg: 'text-sky' },
  groom: { bg: 'bg-coral-soft', fg: 'text-berry-dark' },
  hotel: { bg: 'bg-peach-soft', fg: 'text-[#A8622A]' },
  train: { bg: 'bg-leaf-soft', fg: 'text-leaf' },
  walk: { bg: 'bg-[#F3ECF8]', fg: 'text-[#8A63A8]' },
  other: { bg: 'bg-sand', fg: 'text-brown-muted' }
};
