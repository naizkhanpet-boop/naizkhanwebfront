'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { PHONE_REGEX } from '@/lib/constants';
import type { User } from '@/lib/types';

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next') || '/minii-zaruud';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/minii-zaruud';
  const { user, ready, login } = useAuth();

  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(safeNext);
  }, [ready, user, router, safeNext]);

  const requestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!PHONE_REGEX.test(phone)) return setError('Утасны дугаар 8 оронтой байх ёстой');
    setLoading(true);
    try {
      const d = await api<{ isNewUser: boolean; devCode?: string }>('/auth/request-otp', { method: 'POST', body: { phone } });
      setIsNew(d.isNewUser);
      setDevCode(d.devCode || '');
      setStep('code');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isNew && name.trim().length < 2) return setError('Нэрээ оруулна уу');
    setLoading(true);
    try {
      const d = await api<{ token: string; user: User }>('/auth/verify-otp', {
        method: 'POST',
        body: { phone, code, name: name.trim() || undefined }
      });
      login(d.token, d.user);
      router.replace(safeNext);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-14">
      <Image src="/logo.png" alt="Naizkhan.love" width={180} height={120} className="h-28 w-auto" />
      <div className="w-full rounded-[30px] bg-white p-7 shadow-card">
        <h1 className="text-2xl font-black text-brown">{step === 'phone' ? 'Нэвтрэх / Бүртгүүлэх' : 'Код оруулах'}</h1>
        <p className="mt-1 font-bold text-brown-muted">
          {step === 'phone' ? 'Утасны дугаараа оруулбал SMS код илгээнэ.' : `${phone} дугаарт илгээсэн 6 оронтой кодоо оруулна уу.`}
        </p>

        {step === 'phone' ? (
          <form onSubmit={requestCode} className="mt-6 flex flex-col gap-4">
            <label className="nz-label">
              Утасны дугаар
              <input
                className="nz-input text-lg tracking-wider"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="99112233"
                maxLength={8}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                autoFocus
              />
            </label>
            {error && <p className="font-bold text-berry-dark">{error}</p>}
            <button type="submit" disabled={loading} className="nz-btn-primary text-base">
              {loading ? 'Илгээж байна...' : 'Код авах'}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-6 flex flex-col gap-4">
            {isNew && (
              <label className="nz-label">
                Таны нэр
                <input className="nz-input" placeholder="Жишээ нь: Болд" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
            )}
            <label className="nz-label">
              SMS код
              <input
                className="nz-input text-center text-2xl tracking-[0.5em]"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                autoFocus={!isNew}
              />
            </label>
            {devCode && (
              <p className="rounded-2xl bg-gold-pale px-4 py-2 text-sm font-bold">Хөгжүүлэлтийн горим: код {devCode}</p>
            )}
            {error && <p className="font-bold text-berry-dark">{error}</p>}
            <button type="submit" disabled={loading || code.length !== 6} className="nz-btn-primary text-base">
              {loading ? 'Шалгаж байна...' : isNew ? 'Бүртгүүлэх' : 'Нэвтрэх'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setCode('');
                setError('');
              }}
              className="text-sm font-black text-brown-muted underline"
            >
              Дугаар солих
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
