import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import '../globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '관리자 | TAEYOON LAW', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={jakarta.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700&text=%E6%B3%95%E5%BE%8B%E4%BA%8B%E5%8B%99%E6%89%80%E6%B3%B0%E5%85%81&display=swap" />
      </head>
      <body>
        <NextIntlClientProvider locale="ko" messages={{}}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
