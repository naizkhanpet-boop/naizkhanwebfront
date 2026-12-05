'use client';

import { useRef, useState } from 'react';
import { api, thumb } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { CloseIcon, PlusIcon } from './Icons';
import { MAX_IMAGES } from '@/lib/constants';

export interface UploadedImage {
  url: string;
  publicId: string;
}

interface Props {
  value: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  max?: number;
}

export default function ImageUploader({ value, onChange, max = MAX_IMAGES }: Props) {
  const { token } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState('');

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    const room = max - value.length;
    const list = Array.from(files).slice(0, room);
    if (files.length > room) setError(`Хамгийн ихдээ ${max} зураг оруулна`);
    setBusy(list.length);
    let next = [...value];
    for (const file of list) {
      if (file.size > 8 * 1024 * 1024) {
        setError('Зургийн хэмжээ 8MB-аас ихгүй байх ёстой');
        setBusy((b) => b - 1);
        continue;
      }
      try {
        const fd = new FormData();
        fd.append('image', file);
        const img = await api<UploadedImage>('/uploads', { method: 'POST', body: fd, token });
        next = [...next, img];
        onChange(next);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Зураг оруулж чадсангүй');
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const remove = (pid: string) => onChange(value.filter((v) => v.publicId !== pid));
  const makeCover = (pid: string) => {
    const img = value.find((v) => v.publicId === pid);
    if (img) onChange([img, ...value.filter((v) => v.publicId !== pid)]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {value.map((img, i) => (
          <div key={img.publicId} className="group relative aspect-square overflow-hidden rounded-2xl border-2 border-line bg-sand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(img.url, 300) || img.url} alt={`${i + 1}-р зураг`} className="h-full w-full object-cover" />
            {i === 0 ? (
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-berry px-2 py-0.5 text-[11px] font-black text-white">Нүүр зураг</span>
            ) : (
              <button
                type="button"
                onClick={() => makeCover(img.publicId)}
                className="absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-black"
              >
                Нүүр болгох
              </button>
            )}
            <button
              type="button"
              onClick={() => remove(img.publicId)}
              aria-label="Зураг устгах"
              className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-berry-dark"
            >
              <CloseIcon size={14} />
            </button>
          </div>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <div key={`busy-${i}`} className="flex aspect-square animate-pulse items-center justify-center rounded-2xl bg-sand text-sm font-bold text-brown-muted">
            Оруулж байна...
          </div>
        ))}
        {value.length + busy < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-peach bg-peach-soft font-black text-brown transition hover:bg-[#FFE6CF]"
          >
            <PlusIcon size={26} />
            <span className="text-sm">Зураг нэмэх</span>
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
      <p className="text-xs font-bold text-brown-muted">
        {value.length} / {max} зураг
      </p>
      {error && <p className="text-sm font-bold text-berry-dark">{error}</p>}
    </div>
  );
}
