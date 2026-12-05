import type { FreeFrame, PaidFrame } from './types';

export const DISTRICTS = [
  'Баянзүрх',
  'Баянгол',
  'Сүхбаатар',
  'Чингэлтэй',
  'Хан-Уул',
  'Сонгинохайрхан',
  'Налайх',
  'Багануур',
  'Багахангай',
  'Орон нутаг'
];

export const FREE_FRAMES: FreeFrame[] = ['paw', 'heart', 'cloud', 'ears', 'flower'];
export const PAID_FRAMES: PaidFrame[] = ['gold', 'stars', 'rainbow', 'hearts', 'vip'];

export const PHONE_REGEX = /^[6-9]\d{7}$/;
// Нэг зарт хамгийн ихдээ 5 зураг (backend-тэй ижил)
export const MAX_IMAGES = 5;
