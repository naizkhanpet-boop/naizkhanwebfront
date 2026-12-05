import type { Frame, ListingStatus, ListingType } from './types';

export const ANIMAL_LABELS: Record<string, string> = {
  dog: 'Нохой',
  cat: 'Муур',
  bird: 'Шувуу',
  fish: 'Загас',
  rodent: 'Туулай, мэрэгч',
  other: 'Бусад'
};

export const CATEGORY_LABELS: Record<ListingType, Record<string, string>> = {
  pet: { sale: 'Зарна', adopt: 'Үрчлүүлнэ' },
  product: {
    food: 'Тэжээл',
    toy: 'Тоглоом',
    bed: 'Ор, байшин',
    wear: 'Хувцас, хүзүүвч',
    care: 'Арчилгаа',
    aqua: 'Аквариум',
    other: 'Бусад'
  },
  service: {
    vet: 'Мал эмнэлэг',
    groom: 'Үс засалт, угаалга',
    hotel: 'Амьтны буудал',
    train: 'Сургалт',
    walk: 'Алхуулах, асрах',
    other: 'Бусад'
  }
};

export const TYPE_LABELS: Record<ListingType, string> = {
  pet: 'Амьтан',
  product: 'Бараа',
  service: 'Үйлчилгээ'
};

export const TYPE_PATHS: Record<ListingType, string> = {
  pet: '/zaruud',
  product: '/baraa',
  service: '/uilchilgee'
};

export const FRAME_LABELS: Record<Frame, string> = {
  paw: 'Сарвуу',
  heart: 'Зүрх',
  cloud: 'Үүл',
  ears: 'Муурын чих',
  flower: 'Цэцэг',
  gold: 'Алтан гялбаа',
  stars: 'Одот гялбаа',
  rainbow: 'Солонго',
  hearts: 'Зүрхэн бороо',
  vip: 'VIP титэм'
};

export const STATUS_LABELS: Record<ListingStatus, { label: string; className: string }> = {
  pending_review: { label: 'Админ шалгаж байна', className: 'bg-gold-pale text-brown-ink' },
  pending_payment: { label: 'Төлбөр хүлээгдэж байна', className: 'bg-gold-pale text-brown-ink' },
  active: { label: 'Идэвхтэй', className: 'bg-leaf-soft text-leaf' },
  expired: { label: 'Хугацаа дууссан', className: 'bg-sand text-brown-muted' },
  rejected: { label: 'Татгалзсан', className: 'bg-coral-soft text-berry-dark' },
  sold: { label: 'Зарагдсан', className: 'bg-sky-soft text-sky' }
};

export const CONDITION_LABELS: Record<string, string> = { new: 'Шинэ', like_new: 'Хэрэглэсэн, сайн', used: 'Хэрэглэсэн' };
export const SELLER_LABELS: Record<string, string> = { individual: 'Хувь хүн', shop: 'Дэлгүүр' };
export const FOR_ANIMAL_LABELS: Record<string, string> = { ...{ all: 'Бүх амьтан' }, dog: 'Нохой', cat: 'Муур', bird: 'Шувуу', fish: 'Загас', rodent: 'Мэрэгч', other: 'Бусад' };

/** Төрлөөр зарын суурь үнэ (meta-аас) */
export function basePriceFor(type: ListingType, category: string, prices: { listing: number; product: number; service: number; adopt: number }): number {
  if (type === 'product') return prices.product;
  if (type === 'service') return prices.service;
  return category === 'adopt' ? prices.adopt : prices.listing;
}

export function formatPrice(n: number | null | undefined): string {
  if (n === null || n === undefined) return 'Үнэ тохирно';
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}₮`;
}

export function formatAge(months: number | null | undefined): string | null {
  if (months === null || months === undefined) return null;
  if (months < 12) return `${months} сартай`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y} нас ${m} сартай` : `${y} настай`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export function listingPriceLabel(l: { type: ListingType; category: string; price: number | null; attrs?: { negotiable?: boolean } }): string {
  if (l.type === 'pet' && l.category === 'adopt') return 'Үнэгүй';
  if (l.price === null) return 'Үнэ тохирно';
  if (l.type === 'service') return `${formatPrice(l.price)}-аас`;
  return formatPrice(l.price);
}
