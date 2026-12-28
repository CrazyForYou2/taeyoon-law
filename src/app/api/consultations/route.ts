import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { clientIp, hit, MINUTE } from '@/lib/rate-limit';

const schema = z.object({
  practiceAreaId: z.string().min(1).max(40),
  preferredMemberId: z.string().max(40).nullish(),
  clientName: z.string().trim().min(1).max(60),
  companyName: z.string().trim().max(100).optional(),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v.replace(/\D/g, '').length >= 9),
  email: z.string().trim().toLowerCase().max(200).email(),
  subject: z.string().trim().min(1).max(150),
  message: z.string().trim().min(10).max(5000),
  privacyAgreed: z.literal(true),
  /** 사람에게는 보이지 않는 칸입니다. 값이 있으면 자동 입력 프로그램으로 봅니다. */
  website: z.string().max(200).optional(),
});

const MAX_ATTEMPTS = 5;
/** 한 접속 주소는 10분에 10건, 한 이메일은 1시간에 5건까지 접수합니다. */
const MAX_PER_IP = 10;
const MAX_PER_EMAIL = 5;

function currentYear(): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', year: 'numeric' }).format(new Date());
}

async function nextReferenceNo(): Promise<string> {
  const prefix = `TY-${currentYear()}-`;
  const last = await prisma.consultation.findFirst({
    where: { referenceNo: { startsWith: prefix } },
    orderBy: { referenceNo: 'desc' },
    select: { referenceNo: true },
  });
  const number = last ? Number(last.referenceNo.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(number).padStart(4, '0')}`;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, state: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, state: 'INVALID_INPUT' }, { status: 400 });
  }

  const { website, preferredMemberId, companyName, ...input } = parsed.data;
  if (website) {
    return NextResponse.json({ ok: false, state: 'INVALID_INPUT' }, { status: 400 });
  }

  const limited = () => NextResponse.json({ ok: false, state: 'TOO_MANY_REQUESTS' }, { status: 429 });
  if (hit(`consultation:${clientIp(req.headers)}`, MAX_PER_IP, 10 * MINUTE)) return limited();

  try {
    const recent = await prisma.consultation.count({
      where: { email: input.email, createdAt: { gte: new Date(Date.now() - 60 * MINUTE) } },
    });
    if (recent >= MAX_PER_EMAIL) return limited();

    const [practice, member] = await Promise.all([
      prisma.practiceArea.findFirst({ where: { id: input.practiceAreaId, isPublished: true }, select: { id: true } }),
      preferredMemberId
        ? prisma.member.findFirst({ where: { id: preferredMemberId, isPublished: true }, select: { id: true } })
        : null,
    ]);
    if (!practice || (preferredMemberId && !member)) {
      return NextResponse.json({ ok: false, state: 'INVALID_INPUT' }, { status: 400 });
    }

    // 동시에 접수되면 번호가 겹칠 수 있어, 중복 오류가 나면 다음 번호로 다시 시도합니다.
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      try {
        const created = await prisma.consultation.create({
          data: {
            ...input,
            companyName: companyName || null,
            preferredMemberId: member?.id ?? null,
            referenceNo: await nextReferenceNo(),
          },
          select: { referenceNo: true },
        });
        return NextResponse.json({ ok: true, referenceNo: created.referenceNo }, { status: 201 });
      } catch (err) {
        const duplicated = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
        if (!duplicated || attempt === MAX_ATTEMPTS) throw err;
      }
    }
    throw new Error('접수번호를 만들지 못했습니다.');
  } catch (err) {
    console.error('[POST /api/consultations] error:', err);
    return NextResponse.json({ ok: false, state: 'SERVER_ERROR' }, { status: 500 });
  }
}
