'use client';

import { useState, type FormEvent } from 'react';
import { useLang } from '@/lib/i18n';
import { Link } from '@/lib/router';
import { cn, isEmail } from '@/lib/utils';
import { Logo } from '../visuals/Mark';
import { Maker } from './Maker';

type SubscribeState = 'SUBSCRIBED' | 'REACTIVATED' | 'ALREADY_SUBSCRIBED' | 'INVALID_EMAIL' | 'TOO_MANY_REQUESTS' | 'SERVER_ERROR';

export function Footer() {
  const { t } = useLang();
  return (
    <footer id="footer" className="no-print on-dark bg-navy-950 text-white">
      <div className="wrap grid gap-12 py-14 md:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <Logo dark />
          <address className="mt-7 space-y-1 text-[15px] not-italic text-white/80">
            <p>{t('서울특별시 성동구 연무장길 00, 태윤빌딩 8층', '8F Taeyoon Building, 00 Yeonmujang-gil, Seongdong-gu, Seoul')}</p>
            <p className="num flex flex-wrap gap-x-5">
              <a href="tel:02-6000-1000" className="hover:text-white">TEL 02-6000-1000</a>
              <span>FAX 02-6000-1099</span>
              <a href="mailto:contact@taeyoonlaw.example" className="hover:text-white">contact@taeyoonlaw.example</a>
            </p>
            <p>{t('광고책임변호사 강태윤 (가상)', 'Attorney responsible for advertising: Taeyoon Kang (fictional)')}</p>
          </address>
          <p className="mt-6 max-w-[42em] text-[14px] text-white/65">
            {t(
              '이 사이트의 인물, 사례, 주소, 연락처, 이메일은 아래 제작의뢰 연락처를 빼고 모두 포트폴리오용 가상 데이터이며 실제 법률사무소가 아닙니다.',
              'Every person, case, address, phone number and email on this site is fictional portfolio data. This is not a real law firm. The website commission contact below is the only exception.',
            )}
          </p>
        </div>
        <Newsletter />
      </div>
      <div className="border-t border-white/12">
        <div className="wrap flex flex-col gap-4 py-6 text-[14px] text-white/70 md:flex-row md:items-center md:justify-between">
          <p className="num">© 2026 TAEYOON LAW. Portfolio Demo Only.</p>
          <nav aria-label={t('법적 고지', 'Legal')} className="flex flex-wrap gap-x-6 gap-y-1">
            <Link to="/terms/legal" className="py-1 hover:text-white">{t('법적고지', 'Legal notice')}</Link>
            <Link to="/terms/disclaimer" className="py-1 hover:text-white">{t('면책공고', 'Disclaimer')}</Link>
            <Link to="/terms/privacy" className="py-1 font-semibold text-white">{t('개인정보 처리방침', 'Privacy policy')}</Link>
            <a href="/admin" rel="nofollow" className="py-1 hover:text-white">{t('관리자', 'Admin')}</a>
          </nav>
        </div>
      </div>
      <Maker />
    </footer>
  );
}

function Newsletter() {
  const { t, lang } = useLang();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<SubscribeState | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setState('INVALID_EMAIL');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale: lang }),
      });
      const data = (await res.json()) as { state: SubscribeState };
      const known = data.state in message;
      setState(known ? data.state : 'SERVER_ERROR');
      if (res.ok) setEmail('');
    } catch {
      setState('SERVER_ERROR');
    } finally {
      setBusy(false);
    }
  };

  const message = {
    INVALID_EMAIL: t('이메일 주소를 다시 확인해 주세요. 예: name@company.com', 'Check the email address, for example name@company.com'),
    SUBSCRIBED: t('구독 신청이 완료되었습니다. 다음 호부터 보내 드립니다.', 'You are subscribed. We will send you the next issue.'),
    ALREADY_SUBSCRIBED: t('이미 구독 중인 이메일입니다.', 'This email is already subscribed.'),
    REACTIVATED: t('다시 구독하셨습니다. 다음 호부터 보내 드립니다.', 'Welcome back. We will send you the next issue.'),
    TOO_MANY_REQUESTS: t('신청이 너무 많습니다. 10분 뒤에 다시 시도해 주세요.', 'Too many requests. Please try again in 10 minutes.'),
    SERVER_ERROR: t('구독하지 못했습니다. 잠시 후 다시 시도해 주세요.', 'Could not subscribe. Please try again shortly.'),
  };
  const bad = state !== null && state !== 'SUBSCRIBED' && state !== 'REACTIVATED';

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.02em]">{t('정기 소식지 구독', 'Subscribe to our newsletter')}</h2>
      <p className="mt-2 text-[15px] text-white/75">{t('조달과 공정거래 실무를 1년에 네 번 정리해 보내 드립니다.', 'Procurement and competition practice, four times a year.')}</p>
      <form onSubmit={submit} noValidate className="mt-6">
        <div className="flex border-b border-white/50 focus-within:border-teal-300">
          <label htmlFor="newsletter-email" className="sr-only">{t('이메일', 'Email')}</label>
          <input
            id="newsletter-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setState(null);
            }}
            placeholder="name@company.com"
            aria-invalid={state === 'INVALID_EMAIL'}
            aria-describedby="newsletter-status"
            className="min-w-0 flex-1 bg-transparent py-3 text-[17px] text-white outline-none placeholder:text-white/50"
          />
          <button type="submit" disabled={busy} className="shrink-0 px-2 font-semibold text-teal-300 hover:text-white">{t('구독하기', 'Subscribe')}</button>
        </div>
        <p id="newsletter-status" role="status" className={cn('mt-3 min-h-6 text-[15px]', bad ? 'text-[#f0a9b5]' : 'text-teal-300')}>
          {state && message[state]}
        </p>
      </form>
    </div>
  );
}
