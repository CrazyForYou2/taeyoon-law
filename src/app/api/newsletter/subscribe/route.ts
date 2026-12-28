import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { clientIp, hit, MINUTE } from '@/lib/rate-limit';

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  locale: z.enum(['ko', 'en']).default('ko'),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, state: 'INVALID_JSON' },
      { status: 400 }
    );
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, state: 'INVALID_EMAIL' },
      { status: 400 }
    );
  }

  if (hit(`newsletter:${clientIp(req.headers)}`, 10, 10 * MINUTE)) {
    return NextResponse.json({ ok: false, state: 'TOO_MANY_REQUESTS' }, { status: 429 });
  }

  const { email, locale } = parsed.data;

  try {
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { id: true, status: true },
    });

    if (existing) {
      if (existing.status === 'ACTIVE') {
        return NextResponse.json(
          { ok: false, state: 'ALREADY_SUBSCRIBED' },
          { status: 409 }
        );
      }

      await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: { status: 'ACTIVE', locale },
      });

      return NextResponse.json(
        { ok: true, state: 'REACTIVATED' },
        { status: 200 }
      );
    }

    await prisma.newsletterSubscriber.create({
      data: {
        email,
        locale,
        status: 'ACTIVE',
      },
    });

    return NextResponse.json(
      { ok: true, state: 'SUBSCRIBED' },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/newsletter/subscribe] error:', err);
    return NextResponse.json(
      { ok: false, state: 'SERVER_ERROR' },
      { status: 500 }
    );
  }
}
