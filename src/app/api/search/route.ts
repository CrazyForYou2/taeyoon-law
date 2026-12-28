import { NextResponse, type NextRequest } from 'next/server';
import { searchAll } from '@/lib/queries';
import type { SearchHit } from '@/components/layout/SearchOverlay';

/** 헤더 검색창에 보여 줄 짧은 결과입니다. 전체 결과는 /search 페이지에서 조회합니다. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').slice(0, 60);
  try {
    const { practices, members, posts } = await searchAll(q);
    const hits: SearchHit[] = [
      ...practices.slice(0, 2).map((p) => ({ to: `/practice/${p.slug}`, kind: 'PRACTICE' as const, labelKo: p.titleKo, labelEn: p.titleEn })),
      ...members.slice(0, 3).map((m) => ({
        to: `/professionals/${m.slug}`,
        kind: 'MEMBER' as const,
        labelKo: `${m.nameKo} ${m.positionKo}`,
        labelEn: `${m.nameEn}, ${m.positionEn}`,
      })),
      ...posts.slice(0, 4).map((p) => ({ to: `/insights/${p.slug}`, kind: 'POST' as const, labelKo: p.titleKo, labelEn: p.titleEn })),
    ];
    return NextResponse.json({ hits });
  } catch (err) {
    console.error('[GET /api/search] error:', err);
    return NextResponse.json({ hits: [] }, { status: 500 });
  }
}
