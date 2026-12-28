'use server';

import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin';
import { CMS_KINDS, type CmsKind, type CmsValues, type SaveResult } from '@/lib/cms';
import { toDateInput } from '@/lib/cms-queries';
import { prisma } from '@/lib/prisma';

const kindSchema = z.enum(CMS_KINDS);
const idSchema = z.string().min(1).max(40);

/* 국문은 필수, 영문은 비워 둘 수 있습니다. 비어 있으면 영문 페이지에 국문이 나옵니다. */
const text = (max: number) => z.string().trim().max(max, `${max}자 안으로 적어 주세요`);
const must = (max: number) => text(max).min(1, '입력해 주세요');
const lines = z
  .string()
  .max(6000, '내용이 너무 깁니다')
  .transform((v) => v.split('\n').map((line) => line.trim()).filter(Boolean));
const slug = must(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, '영문 소문자, 숫자, 하이픈만 쓸 수 있습니다');
const order = z.string().trim().regex(/^\d{1,4}$/, '0에서 9999 사이의 숫자를 적어 주세요').transform(Number);
const image = must(500).regex(/^(\/(?!\/)|https:\/\/)\S+$/, '/images/ 또는 https:// 로 시작하는 주소를 적어 주세요');
const day = z
  .string()
  .regex(/^20\d{2}-\d{2}-\d{2}$/, '날짜를 골라 주세요')
  .refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v), '없는 날짜입니다');
const ids = z.array(idSchema).max(100).transform((v) => [...new Set(v)]);

const schemas = {
  practices: z.object({
    slug,
    order,
    isPublished: z.boolean(),
    titleKo: must(60),
    titleEn: text(100),
    subtitleKo: must(150),
    subtitleEn: text(200),
    summaryKo: must(400),
    summaryEn: text(600),
    overviewKo: must(6000),
    overviewEn: text(9000),
    subItems: z
      .array(z.object({ titleKo: text(100), descriptionKo: text(500), titleEn: text(150), descriptionEn: text(800) }))
      .max(20)
      .transform((v) => v.filter((s) => s.titleKo || s.descriptionKo || s.titleEn || s.descriptionEn))
      .refine((v) => v.length > 0, '세부 업무를 하나 이상 적어 주세요')
      .refine((v) => v.every((s) => s.titleKo && s.descriptionKo), '국문 이름과 설명을 모두 적어 주세요'),
    heroImage: image,
    memberIds: ids,
  }),
  professionals: z.object({
    slug,
    order,
    isPublished: z.boolean(),
    nameKo: must(40),
    nameEn: text(80),
    positionKo: must(60),
    positionEn: text(100),
    roleType: z.enum(['LAWYER', 'EXPERT']),
    email: must(200).toLowerCase().email('이메일 형식을 확인해 주세요'),
    directTel: must(30).regex(/^[\d\s()+-]+$/, '숫자와 하이픈으로 적어 주세요'),
    photoUrl: image,
    bioKo: must(4000),
    bioEn: text(6000),
    educationKo: lines,
    educationEn: lines,
    careerKo: lines,
    careerEn: lines,
    qualificationsKo: lines,
    qualificationsEn: lines,
    practiceIds: ids.refine((v) => v.length > 0, '분야를 하나 이상 골라 주세요'),
  }),
  insights: z.object({
    slug,
    category: z.enum(['CASE', 'NEWS', 'PRESS', 'NEWSLETTER']),
    isPublished: z.boolean(),
    isFeatured: z.boolean(),
    publishedAt: day,
    titleKo: must(200),
    titleEn: text(300),
    excerptKo: must(400),
    excerptEn: text(600),
    bodyKo: must(30000),
    bodyEn: text(45000),
    practiceIds: ids,
    memberIds: ids,
  }),
  careers: z.object({
    slug,
    order,
    isPublished: z.boolean(),
    group: z.enum(['LAWYER', 'STAFF']),
    titleKo: must(150),
    titleEn: text(200),
    departmentKo: must(100),
    departmentEn: text(150),
    descriptionKo: must(3000),
    descriptionEn: text(4000),
    requirementsKo: lines.refine((v) => v.length > 0, '입력해 주세요'),
    requirementsEn: lines,
    deadline: z.union([z.literal(''), day]),
  }),
};

const byPractice = (list: string[]) => list.map((practiceAreaId, i) => ({ practiceAreaId, order: i + 1 }));
const byMember = (list: string[]) => list.map((memberId, i) => ({ memberId, order: i + 1 }));

/** 고른 날짜에 지금 시각을 붙입니다. 같은 날 올린 글도 이전 글, 다음 글 순서가 정해집니다. */
function publishDate(date: string): Date {
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', timeStyle: 'medium' }).format(new Date());
  return new Date(`${date}T${time}+09:00`);
}

async function write(kind: CmsKind, id: string | null, raw: unknown): Promise<string> {
  if (kind === 'practices') {
    const { memberIds, subItems, ...rest } = schemas.practices.parse(raw);
    const data = {
      ...rest,
      coverImage: rest.heroImage,
      subItemsKo: subItems.map((s) => ({ title: s.titleKo, description: s.descriptionKo })),
      // 국문과 같은 인덱스를 유지해 영문 일부가 비어 있어도 다음 항목이 앞당겨지지 않게 합니다.
      subItemsEn: subItems.map((s) => ({ title: s.titleEn, description: s.descriptionEn })),
    };
    if (!id) {
      return (await prisma.practiceArea.create({ data: { ...data, members: { create: byMember(memberIds) } }, select: { id: true } })).id;
    }
    // 순서 값은 구성원 쪽 화면에서 정하므로, 여기서는 빠진 연결만 지우고 새 연결만 더합니다.
    const current = await prisma.memberPracticeArea.findMany({ where: { practiceAreaId: id }, select: { memberId: true } });
    const kept = new Set(current.map((m): string => m.memberId));
    await prisma.practiceArea.update({
      where: { id },
      data: {
        ...data,
        members: {
          deleteMany: { memberId: { notIn: memberIds } },
          create: memberIds.filter((m) => !kept.has(m)).map((memberId) => ({ memberId, order: 99 })),
        },
      },
    });
    return id;
  }
  if (kind === 'professionals') {
    const { practiceIds, ...data } = schemas.professionals.parse(raw);
    if (!id) return (await prisma.member.create({ data: { ...data, practices: { create: byPractice(practiceIds) } }, select: { id: true } })).id;
    await prisma.member.update({ where: { id }, data: { ...data, practices: { deleteMany: {}, create: byPractice(practiceIds) } } });
    return id;
  }
  if (kind === 'insights') {
    const { practiceIds, memberIds, publishedAt, ...data } = schemas.insights.parse(raw);
    if (!id) {
      return (
        await prisma.post.create({
          data: { ...data, publishedAt: publishDate(publishedAt), practices: { create: byPractice(practiceIds) }, members: { create: byMember(memberIds) } },
          select: { id: true },
        })
      ).id;
    }
    const before = await prisma.post.findUnique({ where: { id }, select: { publishedAt: true } });
    const sameDay = before && toDateInput(before.publishedAt) === publishedAt;
    await prisma.post.update({
      where: { id },
      data: {
        ...data,
        ...(sameDay ? {} : { publishedAt: publishDate(publishedAt) }),
        practices: { deleteMany: {}, create: byPractice(practiceIds) },
        members: { deleteMany: {}, create: byMember(memberIds) },
      },
    });
    return id;
  }
  const { isPublished, deadline, ...rest } = schemas.careers.parse(raw);
  const data = { ...rest, status: isPublished ? ('OPEN' as const) : ('CLOSED' as const), deadline: deadline ? new Date(`${deadline}T23:59:59+09:00`) : null };
  if (!id) return (await prisma.jobPosting.create({ data, select: { id: true } })).id;
  await prisma.jobPosting.update({ where: { id }, data });
  return id;
}

/** 공개 페이지와 관리자 화면이 함께 새 내용으로 바뀝니다. */
const refresh = () => revalidatePath('/', 'layout');

export async function saveCms(kindInput: CmsKind, idInput: string | null, values: CmsValues): Promise<SaveResult> {
  await requireAdmin();
  const kind = kindSchema.parse(kindInput);
  const id = idInput === null ? null : idSchema.parse(idInput);
  try {
    const saved = await write(kind, id, values);
    refresh();
    return { ok: true, id: saved };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      for (const issue of err.issues) errors[String(issue.path[0])] ??= issue.message;
      return { ok: false, errors, message: '표시된 항목을 확인해 주세요' };
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        const key = String(err.meta?.target ?? '').includes('email') ? 'email' : 'slug';
        return { ok: false, errors: { [key]: '이미 쓰고 있는 값입니다' }, message: '표시된 항목을 확인해 주세요' };
      }
      if (err.code === 'P2025') return { ok: false, errors: {}, message: '이미 삭제된 항목입니다' };
    }
    console.error('[saveCms] error:', err);
    return { ok: false, errors: {}, message: '저장하지 못했습니다. 잠시 후 다시 시도해 주세요' };
  }
}

export async function setCmsPublished(kindInput: CmsKind, idInput: string, on: boolean): Promise<void> {
  await requireAdmin();
  const where = { id: idSchema.parse(idInput) };
  const isPublished = z.boolean().parse(on);
  const kind = kindSchema.parse(kindInput);
  if (kind === 'practices') await prisma.practiceArea.update({ where, data: { isPublished } });
  else if (kind === 'professionals') await prisma.member.update({ where, data: { isPublished } });
  else if (kind === 'insights') await prisma.post.update({ where, data: { isPublished } });
  else await prisma.jobPosting.update({ where, data: { status: isPublished ? 'OPEN' : 'CLOSED' } });
  refresh();
}

/** 삭제는 최고 관리자만 할 수 있습니다. 연결 정보도 함께 지워집니다. */
export async function deleteCms(kindInput: CmsKind, idInput: string): Promise<void> {
  await requireAdmin('SUPER_ADMIN');
  const where = { id: idSchema.parse(idInput) };
  const kind = kindSchema.parse(kindInput);
  if (kind === 'practices') await prisma.practiceArea.delete({ where });
  else if (kind === 'professionals') await prisma.member.delete({ where });
  else if (kind === 'insights') await prisma.post.delete({ where });
  else await prisma.jobPosting.delete({ where });
  refresh();
}
