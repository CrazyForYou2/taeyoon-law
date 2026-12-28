import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin';
import { toDateInput } from '@/lib/cms-queries';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/** 엑셀에서 수식으로 실행될 수 있는 값을 막고 따옴표를 처리합니다. */
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  const admin = await getAdmin();
  if (admin?.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ ok: false, state: admin ? 'FORBIDDEN' : 'UNAUTHORIZED' }, { status: admin ? 403 : 401 });
  }
  const status = new URL(req.url).searchParams.get('status');
  const rows = await prisma.newsletterSubscriber.findMany({
    where: status === 'ACTIVE' || status === 'UNSUBSCRIBED' ? { status } : {},
    orderBy: { createdAt: 'desc' },
  });
  const csv = [['이메일', '언어', '상태', '신청일'], ...rows.map((s) => [s.email, s.locale, s.status === 'ACTIVE' ? '구독 중' : '해지', toDateInput(s.createdAt)])]
    .map((row) => row.map(cell).join(','))
    .join('\r\n');
  // 맨 앞의 BOM 은 엑셀이 한글을 바르게 읽게 합니다.
  return new Response(`\uFEFF${csv}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="taeyoon-subscribers-${toDateInput(new Date())}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
