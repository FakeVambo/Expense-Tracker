import * as dotenv from 'dotenv';
dotenv.config();

import { db } from './index';
import { users } from './schema';
import { eq } from 'drizzle-orm';
import { ensureSchema } from './ensure-schema';
import { claimLegacyDataForUser } from '@/lib/claim-legacy';

async function main() {
  const emailArg = process.argv[2]?.trim().toLowerCase();
  if (!emailArg) {
    console.error('Usage: npm run db:claim -- <user-email>');
    process.exit(1);
  }

  await ensureSchema();
  const [user] = await db.select().from(users).where(eq(users.email, emailArg)).limit(1);
  if (!user) {
    console.error(`No user found with email: ${emailArg}. Register first, then run this script.`);
    process.exit(1);
  }

  await claimLegacyDataForUser(user.id);
  console.log(`Legacy records assigned to ${user.email} (userId=${user.id}).`);
}

main().catch((err) => {
  console.error('Failed to claim legacy data:', err);
  process.exit(1);
});
