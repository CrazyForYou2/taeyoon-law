import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { clearHits, clientIp, hit, isLimited, MINUTE } from '@/lib/rate-limit';

const credentials = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

/** 없는 계정도 비밀번호를 비교하는 시간이 걸리게 해, 응답 시간으로 계정이 있는지 알 수 없게 합니다. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

class LoginLocked extends CredentialsSignin {
  code = 'locked';
}

const MAX_FAILURES = 5;
const WINDOW = 15 * MINUTE;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 8 },
  pages: { signIn: '/admin/login' },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = credentials.safeParse(raw);
        if (!parsed.success) return null;
        // 같은 접속 주소에서 같은 계정으로 5번 틀리면 15분 동안 막습니다.
        const key = `login:${clientIp(request.headers)}:${parsed.data.email}`;
        if (isLimited(key, MAX_FAILURES)) throw new LoginLocked();
        const user = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
        const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !ok) {
          hit(key, MAX_FAILURES, WINDOW);
          return null;
        }
        clearHits(key);
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});
