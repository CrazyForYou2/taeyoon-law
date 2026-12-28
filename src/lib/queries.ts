import { cache } from 'react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type {
  ConsultationView,
  JobView,
  MemberRef,
  MemberView,
  PostCategoryKey,
  PostDetailView,
  PostPageView,
  PostView,
  PracticeRef,
  PracticeView,
  SearchView,
  SubItem,
  SubscriberView,
} from '@/types/site';

/** 서버 컴포넌트와 API 에서만 사용합니다. DB 행을 화면용 값으로 바꿔 돌려줍니다. */

const practiceRef = { id: true, slug: true, titleKo: true, titleEn: true } satisfies Prisma.PracticeAreaSelect;
const memberRef = {
  id: true,
  slug: true,
  nameKo: true,
  nameEn: true,
  positionKo: true,
  positionEn: true,
  photoUrl: true,
} satisfies Prisma.MemberSelect;

const practiceSelect = {
  ...practiceRef,
  order: true,
  subtitleKo: true,
  subtitleEn: true,
  summaryKo: true,
  summaryEn: true,
  overviewKo: true,
  overviewEn: true,
  subItemsKo: true,
  subItemsEn: true,
  heroImage: true,
} satisfies Prisma.PracticeAreaSelect;

const memberSelect = {
  ...memberRef,
  roleType: true,
  email: true,
  directTel: true,
  bioKo: true,
  bioEn: true,
  educationKo: true,
  educationEn: true,
  careerKo: true,
  careerEn: true,
  qualificationsKo: true,
  qualificationsEn: true,
  practices: {
    where: { practiceArea: { isPublished: true } },
    orderBy: { order: 'asc' },
    select: { practiceArea: { select: practiceRef } },
  },
} satisfies Prisma.MemberSelect;

const postSelect = {
  id: true,
  slug: true,
  category: true,
  titleKo: true,
  titleEn: true,
  excerptKo: true,
  excerptEn: true,
  publishedAt: true,
  isPublished: true,
} satisfies Prisma.PostSelect;

type PracticeRow = Prisma.PracticeAreaGetPayload<{ select: typeof practiceSelect }>;
type MemberRow = Prisma.MemberGetPayload<{ select: typeof memberSelect }>;
type PostRow = Prisma.PostGetPayload<{ select: typeof postSelect }>;

const toPractice = (row: PracticeRow): PracticeView => {
  const subItemsKo = (row.subItemsKo as unknown as SubItem[]) ?? [];
  const rawEn = (row.subItemsEn as unknown as SubItem[]) ?? [];
  const subItemsEn = subItemsKo.map((ko, i) => ({
    title: rawEn[i]?.title?.trim() || ko.title,
    description: rawEn[i]?.description?.trim() || ko.description,
  }));
  return { ...row, subItemsKo, subItemsEn };
};

const toMember = (row: MemberRow): MemberView => ({
  ...row,
  practices: row.practices.map((p): PracticeRef => p.practiceArea),
});

const toPost = (row: PostRow): PostView => ({ ...row, publishedAt: row.publishedAt.toISOString() });

/* ── 전문분야 ── */
export const getPractices = cache(async (): Promise<PracticeView[]> => {
  const rows = await prisma.practiceArea.findMany({
    where: { isPublished: true },
    orderBy: { order: 'asc' },
    select: practiceSelect,
  });
  return rows.map(toPractice);
});

export const getPractice = async (slug: string): Promise<PracticeView | null> =>
  (await getPractices()).find((p) => p.slug === slug) ?? null;

/* ── 구성원 ── */
export const getMembers = cache(async (): Promise<MemberView[]> => {
  const rows = await prisma.member.findMany({
    where: { isPublished: true },
    orderBy: { order: 'asc' },
    select: memberSelect,
  });
  return rows.map(toMember);
});

export const getMember = async (slug: string): Promise<MemberView | null> =>
  (await getMembers()).find((m) => m.slug === slug) ?? null;

/* ── 태윤 소식 ── */
export async function getHomePosts(): Promise<PostView[]> {
  const rows = await prisma.post.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
    take: 9,
    select: postSelect,
  });
  return rows.map(toPost);
}

interface PostFilter {
  category?: PostCategoryKey;
  practiceId?: string;
  memberId?: string;
}

export async function getRelatedPosts({ category, practiceId, memberId }: PostFilter): Promise<PostView[]> {
  const rows = await prisma.post.findMany({
    where: {
      isPublished: true,
      ...(category ? { category } : {}),
      ...(practiceId ? { practices: { some: { practiceAreaId: practiceId } } } : {}),
      ...(memberId ? { members: { some: { memberId } } } : {}),
    },
    orderBy: { publishedAt: 'desc' },
    select: postSelect,
  });
  return rows.map(toPost);
}

export async function getPostPage(options: {
  category?: PostCategoryKey;
  q: string;
  sort: 'asc' | 'desc';
  page: number;
  pageSize: number;
}): Promise<PostPageView> {
  const { category, sort, pageSize } = options;
  const q = options.q.trim();
  const contains = { contains: q, mode: 'insensitive' as const };
  const where: Prisma.PostWhereInput = {
    isPublished: true,
    ...(category ? { category } : {}),
    ...(q ? { OR: [{ titleKo: contains }, { titleEn: contains }, { excerptKo: contains }, { excerptEn: contains }] } : {}),
  };
  const total = await prisma.post.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, options.page), pageCount);
  const rows = await prisma.post.findMany({
    where,
    orderBy: { publishedAt: sort },
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: postSelect,
  });
  return { items: rows.map(toPost), total, page, pageCount };
}

export const getPost = cache(async (slug: string): Promise<PostDetailView | null> => {
  const row = await prisma.post.findFirst({
    where: { slug, isPublished: true },
    select: {
      ...postSelect,
      bodyKo: true,
      bodyEn: true,
      practices: {
        where: { practiceArea: { isPublished: true } },
        orderBy: { order: 'asc' },
        select: { practiceArea: { select: practiceRef } },
      },
      members: {
        where: { member: { isPublished: true } },
        orderBy: { order: 'asc' },
        select: { member: { select: memberRef } },
      },
    },
  });
  if (!row) return null;
  return {
    ...row,
    publishedAt: row.publishedAt.toISOString(),
    practices: row.practices.map((p): PracticeRef => p.practiceArea),
    members: row.members.map((m): MemberRef => m.member),
  };
});

export async function getNeighbors(publishedAt: string): Promise<{ prev: PostView | null; next: PostView | null }> {
  const at = new Date(publishedAt);
  const [prev, next] = await Promise.all([
    prisma.post.findFirst({
      where: { isPublished: true, publishedAt: { lt: at } },
      orderBy: { publishedAt: 'desc' },
      select: postSelect,
    }),
    prisma.post.findFirst({
      where: { isPublished: true, publishedAt: { gt: at } },
      orderBy: { publishedAt: 'asc' },
      select: postSelect,
    }),
  ]);
  return { prev: prev && toPost(prev), next: next && toPost(next) };
}

/* ── 채용 ── */
export async function getJobs(): Promise<JobView[]> {
  const rows = await prisma.jobPosting.findMany({
    where: { status: 'OPEN', OR: [{ deadline: null }, { deadline: { gte: new Date() } }] },
    orderBy: { order: 'asc' },
    select: {
      id: true,
      group: true,
      titleKo: true,
      titleEn: true,
      departmentKo: true,
      departmentEn: true,
      descriptionKo: true,
      descriptionEn: true,
      requirementsKo: true,
      requirementsEn: true,
      deadline: true,
    },
  });
  return rows.map((row) => ({ ...row, deadline: row.deadline?.toISOString() ?? null }));
}

/* ── 통합 검색 ── */
const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '');

/** 띄어쓰기와 대소문자를 무시합니다. 데이터가 수천 건을 넘으면 DB 전문 검색으로 바꾸세요. */
export async function searchAll(query: string): Promise<SearchView> {
  const needle = normalize(query);
  if (!needle) return { practices: [], members: [], posts: [] };
  const hit = (...fields: string[]) => fields.some((field) => normalize(field).includes(needle));
  const [practices, members, posts] = await Promise.all([getPractices(), getMembers(), getRelatedPosts({})]);
  return {
    practices: practices.filter((p) =>
      hit(
        p.titleKo,
        p.titleEn,
        p.summaryKo,
        p.summaryEn,
        ...[...p.subItemsKo, ...p.subItemsEn].flatMap((s) => [s.title, s.description]),
      ),
    ),
    members: members.filter((m) =>
      hit(m.nameKo, m.nameEn, m.positionKo, m.positionEn, m.bioKo, m.bioEn, ...m.practices.flatMap((p) => [p.titleKo, p.titleEn])),
    ),
    posts: posts.filter((p) => hit(p.titleKo, p.titleEn, p.excerptKo, p.excerptEn)),
  };
}

/* ── 관리자 ── 반드시 requireAdmin() 을 통과한 뒤에 호출합니다. */
export async function getAdminData(): Promise<{
  consultations: ConsultationView[];
  subscribers: SubscriberView[];
  posts: PostView[];
  members: { id: string; label: string }[];
  newSubscribers: number;
}> {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const [consultations, subscribers, posts, members] = await Promise.all([
    prisma.consultation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        practiceArea: { select: { titleKo: true } },
      },
    }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.post.findMany({ orderBy: { publishedAt: 'desc' }, select: postSelect }),
    prisma.member.findMany({ orderBy: { order: 'asc' }, select: { id: true, nameKo: true, positionKo: true } }),
  ]);
  return {
    consultations: consultations.map((c) => ({
      id: c.id,
      referenceNo: c.referenceNo,
      clientName: c.clientName,
      companyName: c.companyName,
      email: c.email,
      phone: c.phone,
      subject: c.subject,
      message: c.message,
      status: c.status,
      adminMemo: c.adminMemo ?? '',
      createdAt: c.createdAt.toISOString(),
      practiceTitle: c.practiceArea?.titleKo ?? null,
      memberId: c.preferredMemberId,
    })),
    subscribers: subscribers.map((s) => ({
      id: s.id,
      email: s.email,
      locale: s.locale,
      status: s.status,
      createdAt: s.createdAt.toISOString(),
    })),
    posts: posts.map(toPost),
    members: members.map((m) => ({ id: m.id, label: `${m.nameKo} ${m.positionKo}` })),
    newSubscribers: subscribers.filter((s) => s.status === 'ACTIVE' && s.createdAt.getTime() > weekAgo).length,
  };
}
