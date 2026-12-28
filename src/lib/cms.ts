/** 관리자 편집 화면의 항목 정의입니다. 서버와 화면이 함께 씁니다. */
export const CMS_KINDS = ['practices', 'professionals', 'insights', 'careers'] as const;
export type CmsKind = (typeof CMS_KINDS)[number];
export const isCmsKind = (value: string): value is CmsKind => (CMS_KINDS as readonly string[]).includes(value);

export interface SubItemInput {
  titleKo: string;
  descriptionKo: string;
  titleEn: string;
  descriptionEn: string;
}
export type CmsValue = string | boolean | string[] | SubItemInput[];
export type CmsValues = Record<string, CmsValue>;

export interface CmsField {
  /** pair 항목은 뒤에 Ko, En 을 붙여 씁니다. */
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'lines' | 'subitems' | 'select' | 'number' | 'date' | 'image' | 'check' | 'relation';
  pair?: boolean;
  optional?: boolean;
  hint?: string;
  tall?: boolean;
  options?: { value: string; label: string }[];
  relation?: 'practices' | 'members';
}

interface CmsConfig {
  label: string;
  /** 단추와 안내에 쓰는 한 건의 이름 */
  one: string;
  /** 공개 페이지 주소. 상세 페이지가 없으면 목록으로 갑니다. */
  publicPath: (slug: string) => string;
  on: string;
  off: string;
  fields: CmsField[];
}

const slug: CmsField = { key: 'slug', label: '주소 이름', type: 'text', hint: '영문 소문자, 숫자, 하이픈만 씁니다. 바꾸면 이전 주소는 열리지 않습니다.' };
const order: CmsField = { key: 'order', label: '표시 순서', type: 'number', hint: '작은 숫자가 먼저 나옵니다.' };
const LINES = '한 줄에 하나씩 적습니다.';

export const CMS: Record<CmsKind, CmsConfig> = {
  practices: {
    label: '전문분야',
    one: '분야',
    publicPath: (s) => `/ko/practice/${s}`,
    on: '공개',
    off: '비공개',
    fields: [
      { key: 'isPublished', label: '공개', type: 'check' },
      { key: 'title', label: '분야 이름', type: 'text', pair: true },
      { key: 'subtitle', label: '한 줄 소개', type: 'text', pair: true },
      { key: 'summary', label: '요약', type: 'textarea', pair: true, hint: '메인 화면과 분야 목록에 나옵니다.' },
      { key: 'overview', label: '업무 소개', type: 'textarea', pair: true, tall: true, hint: '문단은 빈 줄로 나눕니다.' },
      { key: 'subItems', label: '세부 업무', type: 'subitems' },
      { key: 'heroImage', label: '대표 사진', type: 'image' },
      { key: 'memberIds', label: '담당 구성원', type: 'relation', relation: 'members', optional: true },
      slug,
      order,
    ],
  },
  professionals: {
    label: '구성원',
    one: '구성원',
    publicPath: (s) => `/ko/professionals/${s}`,
    on: '공개',
    off: '비공개',
    fields: [
      { key: 'isPublished', label: '공개', type: 'check' },
      { key: 'name', label: '이름', type: 'text', pair: true },
      { key: 'position', label: '직책', type: 'text', pair: true },
      { key: 'roleType', label: '직군', type: 'select', options: [{ value: 'LAWYER', label: '변호사' }, { value: 'EXPERT', label: '전문가' }] },
      { key: 'practiceIds', label: '담당 분야', type: 'relation', relation: 'practices', hint: '고른 순서대로 표시됩니다.' },
      { key: 'email', label: '이메일', type: 'text' },
      { key: 'directTel', label: '직통 전화', type: 'text' },
      { key: 'photoUrl', label: '사진', type: 'image', hint: '세로로 긴 4:5 비율이 맞습니다.' },
      { key: 'bio', label: '소개', type: 'textarea', pair: true, tall: true },
      { key: 'education', label: '학력', type: 'lines', pair: true, optional: true, hint: LINES },
      { key: 'career', label: '경력', type: 'lines', pair: true, optional: true, hint: LINES },
      { key: 'qualifications', label: '자격', type: 'lines', pair: true, optional: true, hint: LINES },
      slug,
      order,
    ],
  },
  insights: {
    label: '태윤 소식',
    one: '소식',
    publicPath: (s) => `/ko/insights/${s}`,
    on: '발행',
    off: '초안',
    fields: [
      { key: 'isPublished', label: '발행', type: 'check', hint: '끄면 초안으로 저장되어 사이트에 보이지 않습니다.' },
      { key: 'isFeatured', label: '메인 화면에 먼저 표시', type: 'check' },
      {
        key: 'category',
        label: '분류',
        type: 'select',
        options: [
          { value: 'CASE', label: '업무사례' },
          { value: 'NEWS', label: '법인소식' },
          { value: 'PRESS', label: '언론보도' },
          { value: 'NEWSLETTER', label: '정기 소식지' },
        ],
      },
      { key: 'publishedAt', label: '게시일', type: 'date', hint: '표시할 날짜입니다. 예약 발행 기능은 아닙니다.' },
      { key: 'title', label: '제목', type: 'text', pair: true },
      { key: 'excerpt', label: '요약', type: 'textarea', pair: true },
      { key: 'body', label: '본문', type: 'textarea', pair: true, tall: true, hint: '문단은 빈 줄로 나누고, 소제목은 ## 로 시작합니다.' },
      { key: 'practiceIds', label: '관련 분야', type: 'relation', relation: 'practices', optional: true, hint: '고른 순서대로 표시됩니다.' },
      { key: 'memberIds', label: '담당 구성원', type: 'relation', relation: 'members', optional: true, hint: '고른 순서대로 표시됩니다.' },
      slug,
    ],
  },
  careers: {
    label: '인재채용',
    one: '공고',
    publicPath: () => '/ko/careers',
    on: '모집 중',
    off: '마감',
    fields: [
      { key: 'isPublished', label: '모집 중', type: 'check', hint: '마감일이 지난 공고는 켜져 있어도 사이트에 나오지 않습니다.' },
      { key: 'group', label: '모집 구분', type: 'select', options: [{ value: 'LAWYER', label: '변호사·전문가' }, { value: 'STAFF', label: 'STAFF' }] },
      { key: 'title', label: '공고 제목', type: 'text', pair: true },
      { key: 'department', label: '소속', type: 'text', pair: true },
      { key: 'description', label: '담당 업무', type: 'textarea', pair: true },
      { key: 'requirements', label: '지원 자격', type: 'lines', pair: true, hint: LINES },
      { key: 'deadline', label: '마감일', type: 'date', optional: true, hint: '비워 두면 ‘채용 시 마감’으로 표시됩니다.' },
      slug,
      order,
    ],
  },
};

const isBlank = (v: CmsValue | undefined) => (Array.isArray(v) ? v.length === 0 : typeof v === 'string' ? !v.trim() : v === undefined);

/** 국문은 있는데 영문이 비어 있는 항목의 이름을 돌려줍니다. */
export function missingEnglish(kind: CmsKind, values: CmsValues): string[] {
  return CMS[kind].fields
    .filter((field) => {
      if (field.type === 'subitems') {
        return (values[field.key] as SubItemInput[]).some((s) => (s.titleKo.trim() && !s.titleEn.trim()) || (s.descriptionKo.trim() && !s.descriptionEn.trim()));
      }
      return field.pair && !isBlank(values[`${field.key}Ko`]) && isBlank(values[`${field.key}En`]);
    })
    .map((field) => field.label);
}

export interface CmsRow {
  id: string;
  title: string;
  note: string;
  isOn: boolean;
  missingEn: string[];
}
export interface CmsOption {
  id: string;
  label: string;
}
export interface CmsRecord {
  id: string | null;
  values: CmsValues;
  options: { practices: CmsOption[]; members: CmsOption[] };
}
export type SaveResult = { ok: true; id: string } | { ok: false; errors: Record<string, string>; message: string };
