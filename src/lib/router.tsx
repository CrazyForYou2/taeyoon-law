'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { Link as IntlLink, usePathname, useRouter as useIntlRouter } from '@/i18n/routing';

export function scrollToId(id: string) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/** 언어 경로(/ko, /en)를 뺀 현재 주소와 이동 함수 */
export function useRouter() {
  const path = usePathname();
  const query = useSearchParams();
  const router = useIntlRouter();
  return {
    path,
    query,
    navigate: (to: string, { replace = false }: { replace?: boolean } = {}) =>
      replace ? router.replace(to, { scroll: false }) : router.push(to),
    setLocale: (locale: 'ko' | 'en') => {
      const search = query.toString();
      router.replace(`${path}${search ? `?${search}` : ''}`, { locale });
    },
  };
}

type AnchorProps = AnchorHTMLAttributes<HTMLAnchorElement>;

/** 실제로 쓰는 속성만 받습니다. 전체 속성을 넘기면 React 와 next-intl 의 타입 정의 차이로 빌드가 멈춥니다. */
interface LinkProps {
  to: string;
  className?: string;
  children?: ReactNode;
  onClick?: AnchorProps['onClick'];
  'aria-label'?: string;
  'aria-current'?: AnchorProps['aria-current'];
}

export function Link({ to, ...rest }: LinkProps) {
  return <IntlLink href={to} {...rest} />;
}
