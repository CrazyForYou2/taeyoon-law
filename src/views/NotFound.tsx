'use client';

import { ButtonLink } from '@/components/ui';
import { useLang } from '@/lib/i18n';

export function NotFound() {
  const { t } = useLang();
  return (
    <div className="wrap flex min-h-[70svh] flex-col items-start justify-center py-24">
      <h1 className="text-[34px] font-bold tracking-[-0.025em] text-navy-900 md:text-[48px]"><span className="title-bar">{t('페이지를 찾을 수 없습니다', 'Page not found')}</span></h1>
      <p className="mt-5 text-[17px] text-ink-600">{t('주소가 바뀌었거나 게시가 중단된 글일 수 있습니다.', 'The address may have changed, or the article may be unpublished.')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/" variant="solid">{t('홈으로', 'Go home')}</ButtonLink>
        <ButtonLink to="/insights">{t('태윤 소식 보기', 'View insights')}</ButtonLink>
      </div>
    </div>
  );
}
