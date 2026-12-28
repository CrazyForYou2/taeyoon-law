import type { PracticeView } from '@/types/site';

export interface NavItem {
  to: string;
  ko: string;
  en: string;
  sub: { to: string; ko: string; en: string }[];
}

/** 전문분야의 하위 메뉴는 DB 의 공개 분야로 바뀝니다. 아래 값은 DB 를 읽지 못했을 때만 씁니다. */
const NAV: NavItem[] = [
  {
    to: '/practice',
    ko: '전문분야',
    en: 'Practice',
    sub: [
      { to: '/practice/fair-trade', ko: '공정거래', en: 'Fair Trade' },
      { to: '/practice/corporate', ko: '기업자문', en: 'Corporate Advisory' },
      { to: '/practice/litigation', ko: '송무', en: 'Dispute Resolution' },
      { to: '/practice/public-procurement', ko: '공공조달', en: 'Public Procurement' },
    ],
  },
  { to: '/professionals', ko: '구성원', en: 'Professionals', sub: [] },
  { to: '/insights', ko: '태윤 소식', en: 'Insights', sub: [] },
  { to: '/about', ko: '태윤 소개', en: 'About', sub: [{ to: '/about/location', ko: '오시는 길', en: 'Location' }] },
  { to: '/careers', ko: '인재채용', en: 'Careers', sub: [] },
];

export const buildNav = (practices: PracticeView[] | null): NavItem[] =>
  NAV.map((item) =>
    item.to === '/practice' && practices
      ? { ...item, sub: practices.map((p) => ({ to: `/practice/${p.slug}`, ko: p.titleKo, en: p.titleEn || p.titleKo })) }
      : item,
  );
