'use client';

import { useMemo } from 'react';
import { useLocale } from 'next-intl';
import type { Locale } from '@/types/site';

/** DB 의 titleKo / titleEn 같은 짝 필드에서 'title' 만 뽑아 씁니다. */
type PairKey<T> = { [K in keyof T]: K extends `${infer Base}Ko` ? (`${Base}En` extends keyof T ? Base : never) : never }[keyof T];

export interface LangValue {
  lang: Locale;
  /** 화면 문구 */
  t: (ko: string, en: string) => string;
  /** 데이터 필드 */
  f: <T extends object, K extends PairKey<T> & string>(item: T, key: K) => T[`${K}Ko` & keyof T];
}

export function useLang(): LangValue {
  const lang: Locale = useLocale() === 'en' ? 'en' : 'ko';
  return useMemo<LangValue>(
    () => ({
      lang,
      t: (ko, en) => (lang === 'ko' ? ko : en),
      // 영문을 아직 적지 않은 항목은 국문을 보여 줍니다.
      f: (item, key) => {
        const row = item as Record<string, string | unknown[]>;
        const english = row[`${key}En`];
        return (lang === 'en' && english.length > 0 ? english : row[`${key}Ko`]) as never;
      },
    }),
    [lang],
  );
}
