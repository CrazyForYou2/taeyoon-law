import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export type AdminRoleKey = 'SUPER_ADMIN' | 'EDITOR';
export interface AdminSession {
  name: string;
  role: AdminRoleKey;
}

/** 로그인한 관리자를 돌려줍니다. 권한은 매번 DB 에서 읽으므로 삭제되거나 바뀐 계정에도 바로 적용됩니다. */
export async function getAdmin(): Promise<AdminSession | null> {
  const session = await auth();
  const email = session?.user?.email;
  return email ? prisma.adminUser.findUnique({ where: { email }, select: { name: true, role: true } }) : null;
}

/**
 * 관리자 페이지와 모든 관리자 동작의 첫 줄에서 호출합니다.
 * SUPER_ADMIN 은 상담과 구독자의 개인정보, 삭제까지 다루고 EDITOR 는 콘텐츠 편집만 할 수 있습니다.
 */
export async function requireAdmin(role?: 'SUPER_ADMIN'): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  if (role && admin.role !== role) redirect('/admin/insights');
  return admin;
}
