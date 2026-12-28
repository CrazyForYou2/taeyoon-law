import { randomBytes } from 'node:crypto';
import {
  AdminRole,
  PrismaClient,
  type ConsultationStatus,
  type JobGroup,
  type PostCategory,
  type RoleType,
  type SubscriberStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import content from './data/content.json';

const prisma = new PrismaClient();
const PLACEHOLDER = 'ChangeMe!2026';

async function seedAdmin() {
  const email = (process.env.ADMIN_SEED_EMAIL ?? 'admin@taeyoonlaw.example').trim().toLowerCase();
  const name = process.env.ADMIN_SEED_NAME ?? '태윤 관리자';
  const existing = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    console.log(`관리자 계정이 이미 있어 그대로 둡니다: ${email}`);
    return;
  }
  // 예시 비밀번호는 공개되어 있으므로 쓰지 않고, 임의의 비밀번호를 만들어 한 번만 보여 줍니다.
  const given = process.env.ADMIN_SEED_PASSWORD;
  const usable = given && given !== PLACEHOLDER;
  const password = usable ? given : randomBytes(12).toString('base64url');
  await prisma.adminUser.create({
    data: { email, name, role: AdminRole.SUPER_ADMIN, passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`관리자 계정을 만들었습니다: ${email}`);
  if (!usable) console.log(`임시 비밀번호(지금 적어 두세요): ${password}`);
}

async function main() {
  await seedAdmin();

  // 이미 있는 항목은 건드리지 않습니다. 관리자 화면에서 고친 내용이 처음 값으로 돌아가지 않게 하기 위해서입니다.
  const practiceIds = new Map<string, string>();
  for (const practice of content.practices) {
    const row = await prisma.practiceArea.upsert({ where: { slug: practice.slug }, update: {}, create: practice });
    practiceIds.set(practice.slug, row.id);
  }

  const memberIds = new Map<string, string>();
  for (const { practices, roleType, ...rest } of content.members) {
    const data = { ...rest, roleType: roleType as RoleType };
    const found = await prisma.member.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (found) {
      memberIds.set(data.slug, found.id);
      continue;
    }
    const row = await prisma.member.create({ data, select: { id: true } });
    memberIds.set(data.slug, row.id);
    for (const [i, slug] of practices.entries()) {
      const practiceAreaId = practiceIds.get(slug)!;
      await prisma.memberPracticeArea.upsert({
        where: { memberId_practiceAreaId: { memberId: row.id, practiceAreaId } },
        update: { order: i + 1 },
        create: { memberId: row.id, practiceAreaId, order: i + 1 },
      });
    }
  }

  for (const { practices, members, category, publishedAt, ...rest } of content.posts) {
    const data = { ...rest, category: category as PostCategory, publishedAt: new Date(publishedAt) };
    if (await prisma.post.findUnique({ where: { slug: data.slug }, select: { id: true } })) continue;
    const row = await prisma.post.create({ data, select: { id: true } });
    for (const [i, slug] of practices.entries()) {
      const practiceAreaId = practiceIds.get(slug)!;
      await prisma.postPracticeArea.upsert({
        where: { postId_practiceAreaId: { postId: row.id, practiceAreaId } },
        update: { order: i + 1 },
        create: { postId: row.id, practiceAreaId, order: i + 1 },
      });
    }
    for (const [i, slug] of members.entries()) {
      const memberId = memberIds.get(slug)!;
      await prisma.postMember.upsert({
        where: { postId_memberId: { postId: row.id, memberId } },
        update: { order: i + 1 },
        create: { postId: row.id, memberId, order: i + 1 },
      });
    }
  }

  for (const { group, deadline, ...rest } of content.jobs) {
    const data = { ...rest, group: group as JobGroup, deadline: deadline ? new Date(deadline) : null };
    await prisma.jobPosting.upsert({ where: { slug: data.slug }, update: {}, create: data });
  }

  for (const { practice, member, status, createdAt, ...rest } of content.consultations) {
    await prisma.consultation.upsert({
      where: { referenceNo: rest.referenceNo },
      update: {},
      create: {
        ...rest,
        status: status as ConsultationStatus,
        createdAt: new Date(createdAt),
        practiceAreaId: practiceIds.get(practice) ?? null,
        preferredMemberId: member ? (memberIds.get(member) ?? null) : null,
      },
    });
  }
  for (const { status, createdAt, ...rest } of content.subscribers) {
    await prisma.newsletterSubscriber.upsert({
      where: { email: rest.email },
      update: {},
      create: { ...rest, status: status as SubscriberStatus, createdAt: new Date(createdAt) },
    });
  }

  console.log(
    `시드 완료: 분야 ${content.practices.length}, 구성원 ${content.members.length}, 소식 ${content.posts.length}, 채용 ${content.jobs.length}, 상담 ${content.consultations.length}, 구독자 ${content.subscribers.length}`,
  );
}

main()
  .catch((err) => {
    console.error('시드 실패:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
