'use server';

import { AuthError, CredentialsSignin } from 'next-auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { signIn, signOut } from '@/auth';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

const idSchema = z.string().min(1).max(40);

export async function login(_state: { error: string }, formData: FormData): Promise<{ error: string }> {
  try {
    await signIn('credentials', {
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
      redirectTo: '/admin',
    });
    return { error: '' };
  } catch (err) {
    // 로그인에 성공하면 signIn 이 이동을 위해 예외를 던지므로, 인증 오류만 처리합니다.
    if (err instanceof CredentialsSignin && err.code === 'locked') return { error: '로그인 시도가 너무 많습니다. 15분 뒤에 다시 시도해 주세요.' };
    if (err instanceof AuthError) return { error: '이메일 또는 비밀번호가 맞지 않습니다.' };
    throw err;
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: '/admin/login' });
}

const consultationPatch = z.object({
  status: z.enum(['RECEIVED', 'REVIEWING', 'COMPLETED']).optional(),
  adminMemo: z.string().max(5000).optional(),
  preferredMemberId: idSchema.nullable().optional(),
});

export async function updateConsultation(id: string, patch: z.infer<typeof consultationPatch>): Promise<void> {
  await requireAdmin('SUPER_ADMIN');
  await prisma.consultation.update({ where: { id: idSchema.parse(id) }, data: consultationPatch.parse(patch) });
  revalidatePath('/admin');
}

export async function unsubscribeSubscriber(id: string): Promise<void> {
  await requireAdmin('SUPER_ADMIN');
  await prisma.newsletterSubscriber.update({ where: { id: idSchema.parse(id) }, data: { status: 'UNSUBSCRIBED' } });
  revalidatePath('/admin');
}
