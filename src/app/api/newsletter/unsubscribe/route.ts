import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
} as const;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@');
  if (!domain) return '***';
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

function htmlResponse(title: string, contentHtml: string, status: number) {
  const safeTitle = escapeHtml(title);
  const html = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="robots" content="noindex,nofollow" />
    <title>${safeTitle} | TAEYOON LAW</title>
  </head>
  <body style="margin:0;background:#0B1626;color:#F6F7F9;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px;">
    <main style="max-width:460px;width:100%;border:1px solid rgba(220,226,232,0.18);padding:40px;background:#0F1E33;">
      <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.22em;color:#9FC2C7;">TAEYOON LAW</p>
      <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;">${safeTitle}</h1>
      ${contentHtml}
    </main>
  </body>
</html>`;

  return new NextResponse(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      ...SECURITY_HEADERS,
    },
  });
}

function homeLinkHtml(label = '홈으로 돌아가기') {
  return `<a href="/" style="display:inline-block;padding:10px 20px;border:1px solid rgba(220,226,232,0.3);color:#F6F7F9;text-decoration:none;font-size:13px;">${escapeHtml(label)}</a>`;
}

async function extractToken(req: NextRequest): Promise<string | null> {
  const queryToken = req.nextUrl.searchParams.get('token')?.trim();
  if (queryToken) return queryToken;

  const contentType = req.headers.get('content-type') ?? '';
  try {
    if (contentType.includes('application/json')) {
      const body = (await req.json()) as { token?: unknown };
      return typeof body?.token === 'string' ? body.token.trim() || null : null;
    }
    if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const formData = await req.formData();
      const raw = formData.get('token');
      return typeof raw === 'string' ? raw.trim() || null : null;
    }
  } catch {
    return null;
  }

  return null;
}

// GET: 상태 변경 금지 (메일 보안 스캐너의 사전 열람으로 인한 오해지 방지)
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')?.trim();
  if (!token) {
    return htmlResponse(
      '유효하지 않은 요청',
      `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">구독 해지 토큰이 누락되었습니다.</p>${homeLinkHtml()}`,
      400
    );
  }

  try {
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token },
      select: { id: true, email: true, status: true },
    });

    if (!existing) {
      return htmlResponse(
        '구독 정보 없음',
        `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">이미 삭제되었거나 유효하지 않은 링크입니다.</p>${homeLinkHtml()}`,
        404
      );
    }

    if (existing.status === 'UNSUBSCRIBED') {
      return htmlResponse(
        '이미 해지된 구독',
        `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">${escapeHtml(maskEmail(existing.email))} 주소는 이미 정기 소식지 수신이 해지되어 있습니다.</p>${homeLinkHtml()}`,
        200
      );
    }

    const safeToken = escapeHtml(token);
    const safeMaskedEmail = escapeHtml(maskEmail(existing.email));

    return htmlResponse(
      '구독 해지 확인',
      `<p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#CBD5E1;">
        <strong style="color:#F6F7F9;">${safeMaskedEmail}</strong> 주소의 정기 소식지 구독을 해지하시겠습니까?<br />
        아래 버튼을 누르면 수신 거부가 즉시 처리됩니다.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <form method="POST" action="/api/newsletter/unsubscribe" style="margin:0;">
          <input type="hidden" name="token" value="${safeToken}" />
          <button type="submit" style="cursor:pointer;padding:10px 20px;border:1px solid #7A2332;background:#7A2332;color:#F6F7F9;font-size:13px;font-weight:600;">구독 해지 확인</button>
        </form>
        ${homeLinkHtml('취소')}
      </div>`,
      200
    );
  } catch (err) {
    console.error('[GET /api/newsletter/unsubscribe] error:', err);
    return htmlResponse(
      '처리 오류',
      `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">잠시 후 다시 시도해 주세요.</p>${homeLinkHtml()}`,
      500
    );
  }
}

// POST: 실제 수신 거부 처리 (확인 버튼 폼 제출 · JSON · RFC 8058 원클릭 POST 겸용)
export async function POST(req: NextRequest) {
  const isJson = (req.headers.get('content-type') ?? '').includes('application/json');
  const token = await extractToken(req);

  if (!token) {
    if (isJson) {
      return NextResponse.json(
        { ok: false, state: 'MISSING_TOKEN' },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    return htmlResponse(
      '유효하지 않은 요청',
      `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">구독 해지 토큰이 누락되었습니다.</p>${homeLinkHtml()}`,
      400
    );
  }

  try {
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token },
      select: { id: true, status: true },
    });

    if (!existing) {
      if (isJson) {
        return NextResponse.json(
          { ok: false, state: 'NOT_FOUND' },
          { status: 404, headers: SECURITY_HEADERS }
        );
      }
      return htmlResponse(
        '구독 정보 없음',
        `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">이미 삭제되었거나 유효하지 않은 링크입니다.</p>${homeLinkHtml()}`,
        404
      );
    }

    if (existing.status !== 'UNSUBSCRIBED') {
      await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: { status: 'UNSUBSCRIBED' },
      });
    }

    if (isJson) {
      return NextResponse.json(
        { ok: true, state: 'UNSUBSCRIBED' },
        { status: 200, headers: SECURITY_HEADERS }
      );
    }

    return htmlResponse(
      '수신 거부 완료',
      `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">정기 소식지 구독이 정상적으로 해지되었습니다.</p>${homeLinkHtml()}`,
      200
    );
  } catch (err) {
    console.error('[POST /api/newsletter/unsubscribe] error:', err);
    if (isJson) {
      return NextResponse.json(
        { ok: false, state: 'SERVER_ERROR' },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }
    return htmlResponse(
      '처리 오류',
      `<p style="margin:0 0 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">잠시 후 다시 시도해 주세요.</p>${homeLinkHtml()}`,
      500
    );
  }
}
