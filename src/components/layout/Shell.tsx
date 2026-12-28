'use client';

import { useEffect, useMemo, type ReactNode } from 'react';
import { TopButton } from '@/components/layout/Floating';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { markReady } from '@/components/layout/Intro';
import { buildNav } from '@/components/layout/nav';
import { useLang } from '@/lib/i18n';
import { useRouter } from '@/lib/router';
import { ToastProvider } from '@/lib/toast';
import type { PracticeView } from '@/types/site';

/** 공통 레이아웃. 오시는 길의 인쇄 전용 보기에서는 헤더와 푸터를 숨깁니다. */
export function Shell({ practices, children }: { practices: PracticeView[] | null; children: ReactNode }) {
  const nav = useMemo(() => buildNav(practices), [practices]);
  const { path, query } = useRouter();
  const { t } = useLang();
  const isHome = path === '/';
  useEffect(markReady, []);
  const bare = path === '/about/location' && query.get('print') === '1';

  return (
    <ToastProvider>
      <a href="#main" className="sr-only z-[95] bg-white px-4 py-3 font-semibold text-navy-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t('본문으로 바로가기', 'Skip to content')}
      </a>
      {!bare && <Header nav={nav} />}
      <main id="main" tabIndex={-1} className={isHome || bare ? 'outline-none' : 'min-h-[70svh] pt-16 outline-none lg:pt-[76px]'}>
        {children}
      </main>
      {!bare && <Footer />}
      {!bare && <TopButton />}
    </ToastProvider>
  );
}
