import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export type LocaleParams = { params: Promise<{ locale: string }> };
export type SlugParams = { params: Promise<{ locale: string; slug: string }> };
export type SearchParams = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** messages 의 meta 항목으로 페이지 제목을 만듭니다. */
export const pageTitle =
  (key: string) =>
  async ({ params }: LocaleParams): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'meta' });
    return { title: t(key) };
  };

/** 같은 이름이 여러 번 들어온 주소에서도 첫 번째 값만 씁니다. */
export const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? '';
