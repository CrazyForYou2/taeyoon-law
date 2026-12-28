'use client';

import { useEffect } from 'react';
import { buttonClass } from '@/components/ui';
import { useLang } from '@/lib/i18n';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useLang();
  useEffect(() => console.error(error), [error]);
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center py-28">
      <h1 className="text-[32px] font-bold leading-snug tracking-[-0.025em] text-navy-900 md:text-[44px]">{t('페이지를 불러오지 못했습니다', 'This page could not be loaded')}</h1>
      <p className="mt-4 text-[17px] text-ink-600">{t('잠시 후 다시 시도해 주세요.', 'Please try again shortly.')}</p>
      {process.env.NODE_ENV === 'development' && (
        <p className="mt-3 text-[15px] text-burgundy-700">개발 안내: .env 의 DATABASE_URL 과 db:push, db:seed 실행 여부를 확인하세요.</p>
      )}
      <button type="button" onClick={reset} className={buttonClass('solid', 'mt-8')}>{t('다시 시도', 'Try again')}</button>
    </div>
  );
}
