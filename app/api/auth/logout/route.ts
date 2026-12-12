import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  clearSessionCookie,
  deleteSessionByRawToken,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
      await deleteSessionByRawToken(rawToken);
    }
  } catch (error) {
    console.error('Logout error:', error);
  }

  const res = NextResponse.json({ success: true });
  clearSessionCookie(res);
  return res;
}
