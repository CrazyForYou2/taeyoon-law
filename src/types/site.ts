export type Locale = 'ko' | 'en';
export type PostCategoryKey = 'CASE' | 'NEWS' | 'PRESS' | 'NEWSLETTER';
export type RoleTypeKey = 'LAWYER' | 'EXPERT';
export type JobGroupKey = 'LAWYER' | 'STAFF';
export type ConsultationStatusKey = 'RECEIVED' | 'REVIEWING' | 'COMPLETED';
export type SubscriberStatusKey = 'ACTIVE' | 'UNSUBSCRIBED';

/* 서버에서 화면으로 넘기는 값입니다. 날짜는 ISO 문자열입니다. */
export interface SubItem {
  title: string;
  description: string;
}

export interface PracticeView {
  id: string;
  slug: string;
  order: number;
  titleKo: string;
  titleEn: string;
  subtitleKo: string;
  subtitleEn: string;
  summaryKo: string;
  summaryEn: string;
  overviewKo: string;
  overviewEn: string;
  subItemsKo: SubItem[];
  subItemsEn: SubItem[];
  heroImage: string;
}

export type PracticeRef = Pick<PracticeView, 'id' | 'slug' | 'titleKo' | 'titleEn'>;

export interface MemberRef {
  id: string;
  slug: string;
  nameKo: string;
  nameEn: string;
  positionKo: string;
  positionEn: string;
  photoUrl: string;
}

export interface MemberView extends MemberRef {
  roleType: RoleTypeKey;
  email: string;
  directTel: string;
  bioKo: string;
  bioEn: string;
  educationKo: string[];
  educationEn: string[];
  careerKo: string[];
  careerEn: string[];
  qualificationsKo: string[];
  qualificationsEn: string[];
  practices: PracticeRef[];
}

export interface PostView {
  id: string;
  slug: string;
  category: PostCategoryKey;
  titleKo: string;
  titleEn: string;
  excerptKo: string;
  excerptEn: string;
  publishedAt: string;
  isPublished: boolean;
}

export interface PostDetailView extends PostView {
  /** 문단은 빈 줄로 나누고, '## ' 로 시작하는 문단은 소제목입니다. */
  bodyKo: string;
  bodyEn: string;
  practices: PracticeRef[];
  members: MemberRef[];
}

export interface PostPageView {
  items: PostView[];
  total: number;
  page: number;
  pageCount: number;
}

export interface JobView {
  id: string;
  group: JobGroupKey;
  titleKo: string;
  titleEn: string;
  departmentKo: string;
  departmentEn: string;
  descriptionKo: string;
  descriptionEn: string;
  requirementsKo: string[];
  requirementsEn: string[];
  deadline: string | null;
}

export interface ConsultationView {
  id: string;
  referenceNo: string;
  clientName: string;
  companyName: string | null;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ConsultationStatusKey;
  adminMemo: string;
  createdAt: string;
  practiceTitle: string | null;
  memberId: string | null;
}

export interface SubscriberView {
  id: string;
  email: string;
  locale: string;
  status: SubscriberStatusKey;
  createdAt: string;
}

export interface SearchView {
  practices: PracticeView[];
  members: MemberView[];
  posts: PostView[];
}

const kstDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** 어디서 실행하든 한국 시간 기준 YYYY.MM.DD 로 표시합니다. */
export function formatDateDot(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  const parts = kstDateFormatter.formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}.${get('month')}.${get('day')}`;
}
