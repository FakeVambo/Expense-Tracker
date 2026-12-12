import { client } from '@/db';
import { ensureSchema } from '@/db/ensure-schema';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export async function checkAuthRateLimit(
  action: 'login' | 'register',
  identifier: string
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  await ensureSchema();
  const now = Date.now();
  const nextReset = now + WINDOW_MS;
  const key = `${action}:${identifier}`;

  const result = await client.execute({
    sql: `
      INSERT INTO auth_rate_limits (key, count, reset_at)
      VALUES (?, 1, ?)
      ON CONFLICT(key) DO UPDATE SET
        count = CASE WHEN auth_rate_limits.reset_at <= ? THEN 1 ELSE auth_rate_limits.count + 1 END,
        reset_at = CASE WHEN auth_rate_limits.reset_at <= ? THEN ? ELSE auth_rate_limits.reset_at END
      RETURNING count, reset_at
    `,
    args: [key, nextReset, now, now, nextReset],
  });

  const count = Number(result.rows[0]?.count ?? 1);
  const resetAt = Number(result.rows[0]?.reset_at ?? nextReset);
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

  return {
    allowed: count <= MAX_ATTEMPTS,
    retryAfterSeconds,
  };
}
