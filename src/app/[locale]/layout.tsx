import { Suspense, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Shell } from '@/components/layout/Shell';
import { routing } from '@/i18n/routing';
import { getPractices } from '@/lib/queries';
import '../globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });

/** 모든 페이지가 DB 를 읽으므로 빌드할 때 미리 만들지 않습니다. */
export const dynamic = 'force-dynamic';

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'brand' });
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: `${t('name')} | TAEYOON LAW`, template: '%s | TAEYOON LAW' },
    description: t('description'),
    openGraph: {
      type: 'website',
      siteName: 'TAEYOON LAW',
      locale: locale === 'en' ? 'en_US' : 'ko_KR',
      images: [{ url: '/images/hero/og.jpg', width: 1200, height: 630, alt: t('name') }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as 'ko' | 'en')) notFound();
  // DB 를 읽지 못해도 메뉴는 기본값으로 나오게 합니다.
  const [messages, practices] = await Promise.all([getMessages(), getPractices().catch(() => null)]);

  return (
    <html lang={locale} className={jakarta.variable} suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700&text=%E6%B3%95%E5%BE%8B%E4%BA%8B%E5%8B%99%E6%89%80%E6%B3%B0%E5%85%81&display=swap" />
      </head>
      <body>
        <NextIntlClientProvider messages={messages}>
          <Suspense>
            <Shell practices={practices}>{children}</Shell>
          </Suspense>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
