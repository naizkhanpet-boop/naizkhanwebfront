'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { PHONE_REGEX } from '@/lib/constants';
import type { User } from '@/lib/types';

type Mode = 'login' | 'register';

const PIN_REGEX = /^\d{4}$/;
// PIN мартсан хэрэглэгч хаашаа хандахыг энд бичнэ
const SUPPORT_TEXT = 'PIN-ээ мартсан бол Naizkhan.love-ийн Facebook хуудсаар холбогдоорой.';

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next') || '/minii-zaruud';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/minii-zaruud';
  const { user, ready, login } = useAuth();

  const [mode, setMode] = useState<Mode>('login');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(safeNext);
  }, [ready, user, router, safeNext]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError('');
    setPin('');
    setPin2('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!PHONE_REGEX.test(phone)) return setError('Утасны дугаар 8 оронтой байх ёстой');
    if (!PIN_REGEX.test(pin)) return setError('PIN 4 оронтой тоо байх ёстой');
    if (mode === 'register') {
      if (name.trim().length < 2) return setError('Нэрээ оруулна уу');
      if (pin !== pin2) return setError('Хоёр PIN таарахгүй байна');
    }

    setLoading(true);
    try {
      const d = await api<{ token: string; user: User }>(mode === 'login' ? '/auth/login' : '/auth/register', {
        method: 'POST',
        body: mode === 'login' ? { phone, pin } : { name: name.trim(), phone, pin }
      });
      login(d.token, d.user);
      router.replace(safeNext);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const pinInputClass = 'nz-input text-center text-2xl tracking-[0.5em]';

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-14">
      <Image src="/logo.png" alt="Naizkhan.love" width={180} height={120} className="h-28 w-auto" />
      <div className="w-full rounded-[30px] bg-white p-7 shadow-card">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-gold-pale p-1" role="tablist">
          {(['login', 'register'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className={`rounded-full py-2.5 text-sm font-black transition ${
                mode === m ? 'bg-brown text-white shadow' : 'text-brown-muted hover:text-brown'
              }`}
            >
              {m === 'login' ? 'Нэвтрэх' : 'Бүртгүүлэх'}
            </button>
          ))}
        </div>

        <h1 className="mt-6 text-2xl font-black text-brown">{mode === 'login' ? 'Тавтай морил!' : 'Шинэ бүртгэл'}</h1>
        <p className="mt-1 font-bold text-brown-muted">
          {mode === 'login'
            ? 'Утасны дугаар болон 4 оронтой PIN-ээ оруулна уу.'
            : 'Нэр, утасны дугаараа оруулаад 4 оронтой PIN код зохионо уу.'}
        </p>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          {mode === 'register' && (
            <label className="nz-label">
              Таны нэр
              <input
                className="nz-input"
                placeholder="Жишээ нь: Болд"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                maxLength={60}
              />
            </label>
          )}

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

          <label className="nz-label">
            {mode === 'login' ? 'PIN код' : 'PIN код зохиох'}
            <input
              className={pinInputClass}
              type="password"
              inputMode="numeric"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="••••"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            />
          </label>

          {mode === 'register' && (
            <>
              <label className="nz-label">
                PIN кодоо давтах
                <input
                  className={pinInputClass}
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  placeholder="••••"
                  maxLength={4}
                  value={pin2}
                  onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))}
                />
              </label>
              <p className="text-sm font-bold text-brown-muted">
                1234, 0000 гэх мэт амархан PIN зөвшөөрөгдөхгүй. PIN-ээ бусдад бүү хэлээрэй.
              </p>
            </>
          )}

          {error && <p className="font-bold text-berry-dark">{error}</p>}

          <button type="submit" disabled={loading} className="nz-btn-primary text-base">
            {loading ? 'Түр хүлээнэ үү...' : mode === 'login' ? 'Нэвтрэх' : 'Бүртгүүлэх'}
          </button>

          {mode === 'login' && <p className="text-center text-sm font-bold text-brown-muted">{SUPPORT_TEXT}</p>}
        </form>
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