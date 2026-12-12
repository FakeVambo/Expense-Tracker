import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { ensureSchema } from '@/db/ensure-schema';
import { users } from '@/db/schema';
import {
  attachSessionCookie,
  createSession,
  hashPassword,
  seedDefaultUserData,
  shouldClaimLegacyData,
} from '@/lib/auth';
import { claimLegacyDataForUser } from '@/lib/claim-legacy';
import { checkAuthRateLimit, getClientIp } from '@/lib/rate-limit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkAuthRateLimit('register', ip);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 1 || name.length > 80) {
      return NextResponse.json({ error: 'Name must be between 1 and 80 characters.' }, { status: 422 });
    }
    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 422 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must be between 8 and 128 characters.' }, { status: 422 });
    }

    await ensureSchema();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        createdAt: new Date().toISOString(),
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    await seedDefaultUserData(newUser.id);
    if (shouldClaimLegacyData(newUser.email)) {
      await claimLegacyDataForUser(newUser.id);
    }

    const { rawToken, expiresAt } = await createSession(newUser.id);
    const res = NextResponse.json({ user: newUser }, { status: 201 });
    attachSessionCookie(res, rawToken, expiresAt);
    return res;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}
