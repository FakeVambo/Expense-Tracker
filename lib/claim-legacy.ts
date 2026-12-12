import { client } from '@/db';
import { ensureSchema } from '@/db/ensure-schema';

/**
 * Assigns any legacy pre-auth rows (where user_id IS NULL) to the specified user.
 * Uses conflict-safe SQL for tables with per-user unique constraints.
 */
export async function claimLegacyDataForUser(userId: number): Promise<void> {
  await ensureSchema();

  // Check quickly if any legacy rows exist
  const check = await client.execute({
    sql: `
      SELECT (
        (SELECT COUNT(*) FROM expenses WHERE user_id IS NULL) +
        (SELECT COUNT(*) FROM income WHERE user_id IS NULL) +
        (SELECT COUNT(*) FROM debts WHERE user_id IS NULL) +
        (SELECT COUNT(*) FROM monthly_budgets WHERE user_id IS NULL) +
        (SELECT COUNT(*) FROM fixed_expenses WHERE user_id IS NULL) +
        (SELECT COUNT(*) FROM shops WHERE user_id IS NULL) +
        (SELECT COUNT(*) FROM categories WHERE user_id IS NULL)
      ) AS total
    `,
    args: [],
  });

  const totalLegacy = Number(check.rows[0]?.total ?? 0);
  if (totalLegacy === 0) return;

  await client.execute({
    sql: `UPDATE expenses SET user_id = ? WHERE user_id IS NULL`,
    args: [userId],
  });
  await client.execute({
    sql: `UPDATE income SET user_id = ? WHERE user_id IS NULL`,
    args: [userId],
  });
  await client.execute({
    sql: `UPDATE debts SET user_id = ? WHERE user_id IS NULL`,
    args: [userId],
  });
  await client.execute({
    sql: `UPDATE fixed_expenses SET user_id = ? WHERE user_id IS NULL`,
    args: [userId],
  });

  // Unique-constrained tables: transfer non-conflicting rows, then remove duplicate NULL rows
  await client.execute({
    sql: `
      UPDATE monthly_budgets
      SET user_id = ?
      WHERE user_id IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM monthly_budgets mb2
          WHERE mb2.user_id = ? AND mb2.month = monthly_budgets.month
        )
    `,
    args: [userId, userId],
  });

  await client.execute({
    sql: `
      UPDATE shops
      SET user_id = ?
      WHERE user_id IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM shops s2
          WHERE s2.user_id = ? AND s2.name = shops.name
        )
    `,
    args: [userId, userId],
  });
  await client.execute({
    sql: `
      DELETE FROM shops
      WHERE user_id IS NULL
        AND EXISTS (
          SELECT 1 FROM shops s2
          WHERE s2.user_id = ? AND s2.name = shops.name
        )
    `,
    args: [userId],
  });

  await client.execute({
    sql: `
      UPDATE categories
      SET user_id = ?
      WHERE user_id IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM categories c2
          WHERE c2.user_id = ? AND c2.name = categories.name
        )
    `,
    args: [userId, userId],
  });
  await client.execute({
    sql: `
      DELETE FROM categories
      WHERE user_id IS NULL
        AND EXISTS (
          SELECT 1 FROM categories c2
          WHERE c2.user_id = ? AND c2.name = categories.name
        )
    `,
    args: [userId],
  });
}
