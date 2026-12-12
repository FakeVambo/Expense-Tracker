import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { ensureSchema } from '@/db/ensure-schema';
import { users } from '@/db/schema';
import {
  attachSessionCookie,
  createSession,
  dummyPasswordVerify,
  shouldClaimLegacyData,
  verifyPassword,
} from '@/lib/auth';
import { claimLegacyDataForUser } from '@/lib/claim-legacy';
import { checkAuthRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkAuthRateLimit('login', ip);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password || email.length > 254 || password.length > 128) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    await ensureSchema();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      await dummyPasswordVerify();
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (shouldClaimLegacyData(user.email)) {
      await claimLegacyDataForUser(user.id);
    }

    const { rawToken, expiresAt } = await createSession(user.id);
    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
    attachSessionCookie(res, rawToken, expiresAt);
    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Failed to sign in' }, { status: 500 });
  }
}
