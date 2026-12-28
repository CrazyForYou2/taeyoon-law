'use client';

import { useEffect, useState } from 'react';
import { useLang } from '@/lib/i18n';

/**
 * 푸터 맨 아래의 홈페이지 제작의뢰 영역. 이 안의 연락처만 실제 연락처입니다.
 * 방문자 수는 외부 서비스 Abacus 에 저장합니다. 페이지를 새로 열 때마다 1씩 더하고(같은 사람도 포함), 날짜는 한국 시간 기준입니다.
 */
const COUNTER = 'https://abacus.jasoncameron.dev';
const NAMESPACE = 'taeyoon-law-portfolio-crazyforyou2';

/** 화면을 옮겨 다녀도 한 번만 세도록 결과를 기억합니다. */
let visits: Promise<[number | null, number | null]> | null = null;

async function readCount(key: string): Promise<number | null> {
  // 내 컴퓨터에서 열 때는 숫자를 늘리지 않고 읽기만 합니다.
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  try {
    const res = await fetch(`${COUNTER}/${local ? 'get' : 'hit'}/${NAMESPACE}/${key}`, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (local && res.status === 404) return 0;
    const { value } = (await res.json()) as { value?: number };
    return res.ok && Number.isSafeInteger(value) ? value! : null;
  } catch {
    return null;
  }
}

function useVisits() {
  const [counts, setCounts] = useState<[number | null, number | null] | null>(null);
  useEffect(() => {
    let alive = true;
    const day = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    visits ??= Promise.all([readCount(`day-${day}`), readCount('total')]);
    void visits.then((v) => alive && setCounts(v));
    return () => {
      alive = false;
    };
  }, []);
  return counts;
}

export function Maker() {
  const { t } = useLang();
  const counts = useVisits();
  const failed = counts !== null && counts.every((c) => c === null);
  const row = 'grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-x-5';
  const link = 'inline-flex min-h-11 items-center underline-offset-4 hover:text-teal-300 hover:underline lg:min-h-9';

  return (
    <section aria-labelledby="maker-title" className="border-t border-white/20 bg-navy-900">
      <div className="wrap grid gap-x-14 gap-y-9 py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto] lg:items-center">
        <div>
          <h2 id="maker-title" className="inline-block border-b-2 border-burgundy-400 pb-2.5 text-[24px] font-bold tracking-[-0.02em]">{t('홈페이지 제작의뢰', 'Commission a website')}</h2>
          <p className="mt-4 max-w-[32em] text-[15px] leading-[1.8] text-white/80">
            {t(
              '법률사무소 태윤은 포트폴리오로 만든 가상의 사무소입니다. 변호사 이력, 사례, 주소, 전화번호는 모두 예시이며, 이 칸의 연락처만 실제 제작 문의처입니다.',
              'Taeyoon Law is a fictional firm made for a portfolio. Its people, cases, address and phone numbers are examples. Only the contact details here are real.',
            )}
          </p>
        </div>
        <dl className="text-[16px]">
          <div className={row}><dt className="text-teal-300">{t('담당자 이름', 'Contact')}</dt><dd className="flex min-h-11 items-center font-semibold lg:min-h-9">{t('김태윤', 'Taeyoon Kim')}</dd></div>
          <div className={row}><dt className="text-teal-300">{t('연락처', 'Phone')}</dt><dd className="num font-semibold"><a className={link} href="tel:010-5959-1793">010-5959-1793</a></dd></div>
          <div className={row}><dt className="text-teal-300">Email</dt><dd className="num font-semibold"><a className={link} href={`mailto:skainer22@gmail.com?subject=${encodeURIComponent('홈페이지 제작 의뢰')}`}>skainer22@gmail.com</a></dd></div>
        </dl>
        <a href="https://open.kakao.com/o/s3hSJZ2i" target="_blank" rel="noopener noreferrer" className="flex min-h-[52px] items-center justify-center bg-[#FEE500] px-7 text-[16px] font-bold text-[#191919] transition-colors hover:bg-white">
          {t('카카오톡 1:1 제작 상담', 'Chat on KakaoTalk')}
        </a>
      </div>
      {!failed && (
        <div className="wrap">
          <div className="flex flex-col gap-x-12 gap-y-3 border-t border-white/20 pb-8 pt-6 md:flex-row md:items-center md:justify-between md:pr-20">
            <p className="flex flex-wrap items-baseline gap-x-10 gap-y-1 text-[15px] text-white/80">
              {[t('오늘 방문자', 'Visitors today'), t('총 방문자', 'Total visitors')].map((label, i) => (
                <span key={label} className="inline-flex items-baseline gap-3">
                  {label} <b className="num min-w-[1ch] text-[26px] leading-none text-white">{counts?.[i]?.toLocaleString('ko-KR') ?? '–'}</b>
                </span>
              ))}
            </p>
            <p className="pr-16 text-[14px] text-white/65 md:pr-0">{t('방문 수는 외부 서비스 Abacus로 집계합니다', 'Visits are counted by Abacus, an external service')}</p>
          </div>
        </div>
      )}
    </section>
  );
}
