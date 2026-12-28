import { prisma } from '@/lib/prisma';
import { CMS, missingEnglish, type CmsKind, type CmsRecord, type CmsRow, type CmsValues, type SubItemInput } from '@/lib/cms';
import { CATEGORY } from '@/lib/utils';
import { formatDateDot, type SubItem } from '@/types/site';

/** 관리자 편집 화면용 조회입니다. 반드시 requireAdmin() 을 통과한 뒤에 호출합니다. */

const text = (list: string[]) => list.join('\n');
/** 날짜 입력칸에 넣을 한국 시간 기준 YYYY-MM-DD */
export const toDateInput = (date: Date) => formatDateDot(date.toISOString()).replaceAll('.', '-');

function toSubItems(ko: unknown, en: unknown): SubItemInput[] {
  const a = (ko ?? []) as SubItem[];
  const b = (en ?? []) as SubItem[];
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => ({
    titleKo: a[i]?.title ?? '',
    descriptionKo: a[i]?.description ?? '',
    titleEn: b[i]?.title ?? '',
    descriptionEn: b[i]?.description ?? '',
  }));
}

interface Loaded {
  id: string;
  values: CmsValues;
  note: string;
}

async function load(kind: CmsKind, id?: string): Promise<Loaded[]> {
  const where = id ? { id } : {};
  if (kind === 'practices') {
    const rows = await prisma.practiceArea.findMany({ where, orderBy: { order: 'asc' }, include: { members: { orderBy: { order: 'asc' } } } });
    return rows.map((r) => ({
      id: r.id,
      note: `구성원 ${r.members.length}명`,
      values: {
        slug: r.slug,
        order: String(r.order),
        isPublished: r.isPublished,
        titleKo: r.titleKo,
        titleEn: r.titleEn,
        subtitleKo: r.subtitleKo,
        subtitleEn: r.subtitleEn,
        summaryKo: r.summaryKo,
        summaryEn: r.summaryEn,
        overviewKo: r.overviewKo,
        overviewEn: r.overviewEn,
        subItems: toSubItems(r.subItemsKo, r.subItemsEn),
        heroImage: r.heroImage,
        memberIds: r.members.map((m): string => m.memberId),
      },
    }));
  }
  if (kind === 'professionals') {
    const rows = await prisma.member.findMany({ where, orderBy: { order: 'asc' }, include: { practices: { orderBy: { order: 'asc' } } } });
    return rows.map((r) => ({
      id: r.id,
      note: r.positionKo,
      values: {
        slug: r.slug,
        order: String(r.order),
        isPublished: r.isPublished,
        nameKo: r.nameKo,
        nameEn: r.nameEn,
        positionKo: r.positionKo,
        positionEn: r.positionEn,
        roleType: r.roleType,
        email: r.email,
        directTel: r.directTel,
        photoUrl: r.photoUrl,
        bioKo: r.bioKo,
        bioEn: r.bioEn,
        educationKo: text(r.educationKo),
        educationEn: text(r.educationEn),
        careerKo: text(r.careerKo),
        careerEn: text(r.careerEn),
        qualificationsKo: text(r.qualificationsKo),
        qualificationsEn: text(r.qualificationsEn),
        practiceIds: r.practices.map((p): string => p.practiceAreaId),
      },
    }));
  }
  if (kind === 'insights') {
    const rows = await prisma.post.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      include: { practices: { orderBy: { order: 'asc' } }, members: { orderBy: { order: 'asc' } } },
    });
    return rows.map((r) => ({
      id: r.id,
      note: `${CATEGORY[r.category].ko}, ${formatDateDot(r.publishedAt.toISOString())}`,
      values: {
        slug: r.slug,
        category: r.category,
        isPublished: r.isPublished,
        isFeatured: r.isFeatured,
        publishedAt: toDateInput(r.publishedAt),
        titleKo: r.titleKo,
        titleEn: r.titleEn,
        excerptKo: r.excerptKo,
        excerptEn: r.excerptEn,
        bodyKo: r.bodyKo,
        bodyEn: r.bodyEn,
        practiceIds: r.practices.map((p): string => p.practiceAreaId),
        memberIds: r.members.map((m): string => m.memberId),
      },
    }));
  }
  const rows = await prisma.jobPosting.findMany({ where, orderBy: { order: 'asc' } });
  return rows.map((r) => ({
    id: r.id,
    note: !r.deadline ? '채용 시 마감' : `${formatDateDot(r.deadline.toISOString())} 마감${r.deadline < new Date() ? ' (지남)' : ''}`,
    values: {
      slug: r.slug,
      order: String(r.order),
      isPublished: r.status === 'OPEN',
      group: r.group,
      titleKo: r.titleKo,
      titleEn: r.titleEn,
      departmentKo: r.departmentKo,
      departmentEn: r.departmentEn,
      descriptionKo: r.descriptionKo,
      descriptionEn: r.descriptionEn,
      requirementsKo: text(r.requirementsKo),
      requirementsEn: text(r.requirementsEn),
      deadline: r.deadline ? toDateInput(r.deadline) : '',
    },
  }));
}

export async function getCmsList(kind: CmsKind): Promise<CmsRow[]> {
  return (await load(kind)).map(({ id, values, note }) => ({
    id,
    note,
    title: String(values.titleKo ?? values.nameKo),
    isOn: values.isPublished === true,
    missingEn: missingEnglish(kind, values),
  }));
}

function emptyValues(kind: CmsKind): CmsValues {
  const values: CmsValues = {};
  for (const field of CMS[kind].fields) {
    const blank =
      field.type === 'check' ? false
      : field.type === 'relation' || field.type === 'subitems' ? []
      : field.type === 'select' ? field.options![0].value
      : field.type === 'number' ? '100'
      : '';
    if (field.pair) Object.assign(values, { [`${field.key}Ko`]: blank, [`${field.key}En`]: blank });
    else values[field.key] = blank;
  }
  if (kind === 'insights') values.publishedAt = toDateInput(new Date());
  return values;
}

/** id 가 'new' 이면 빈 양식을 돌려주고, 없는 id 이면 null 을 돌려줍니다. */
export async function getCmsRecord(kind: CmsKind, id: string): Promise<CmsRecord | null> {
  const [found, practices, members] = await Promise.all([
    id === 'new' ? null : load(kind, id),
    prisma.practiceArea.findMany({ orderBy: { order: 'asc' }, select: { id: true, titleKo: true } }),
    prisma.member.findMany({ orderBy: { order: 'asc' }, select: { id: true, nameKo: true, positionKo: true } }),
  ]);
  if (found && !found[0]) return null;
  return {
    id: found?.[0].id ?? null,
    values: found?.[0].values ?? emptyValues(kind),
    options: {
      practices: practices.map((p) => ({ id: p.id, label: p.titleKo })),
      members: members.map((m) => ({ id: m.id, label: `${m.nameKo} ${m.positionKo}` })),
    },
  };
}
