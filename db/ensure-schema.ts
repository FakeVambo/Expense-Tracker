import { client } from './index';

let schemaReadyPromise: Promise<void> | null = null;

const USER_SCOPED_TABLES = [
  'monthly_budgets',
  'expenses',
  'fixed_expenses',
  'shops',
  'categories',
  'debts',
  'income',
] as const;

async function applyAuthSchema(): Promise<void> {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      email text NOT NULL,
      name text NOT NULL,
      password_hash text NOT NULL,
      created_at text NOT NULL
    )
  `);
  await client.execute(`CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email)`);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS sessions (
      id text PRIMARY KEY NOT NULL,
      user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at text NOT NULL,
      created_at text NOT NULL
    )
  `);
  await client.execute(`CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id)`);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS auth_rate_limits (
      key text PRIMARY KEY NOT NULL,
      count integer NOT NULL,
      reset_at integer NOT NULL
    )
  `);

  for (const table of USER_SCOPED_TABLES) {
    const info = await client.execute(`PRAGMA table_info("${table}")`);
    if (info.rows.length === 0) continue;
    const hasUserId = info.rows.some((row) => String(row.name) === 'user_id');
    if (!hasUserId) {
      await client.execute(
        `ALTER TABLE "${table}" ADD COLUMN user_id integer REFERENCES users(id) ON DELETE CASCADE`
      );
    }
  }

  // Replace legacy global unique indexes with per-user composite unique indexes
  await client.execute(`DROP INDEX IF EXISTS monthly_budgets_month_unique`);
  await client.execute(`DROP INDEX IF EXISTS shops_name_unique`);
  await client.execute(`DROP INDEX IF EXISTS categories_name_unique`);

  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS monthly_budgets_user_month_unique ON monthly_budgets (user_id, month)`
  );
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS shops_user_name_unique ON shops (user_id, name)`
  );
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS categories_user_name_unique ON categories (user_id, name)`
  );
  await client.execute(
    `CREATE INDEX IF NOT EXISTS expenses_user_month_idx ON expenses (user_id, month)`
  );
  await client.execute(
    `CREATE INDEX IF NOT EXISTS income_user_month_idx ON income (user_id, month)`
  );
  await client.execute(
    `CREATE INDEX IF NOT EXISTS debts_user_id_idx ON debts (user_id)`
  );
  await client.execute(
    `CREATE INDEX IF NOT EXISTS fixed_expenses_user_month_idx ON fixed_expenses (user_id, month)`
  );
}

/**
 * Ensures auth tables and per-user columns/indexes exist in Turso.
 * Cached per server instance; clears on failure so transient errors can retry.
 */
export function ensureSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = applyAuthSchema().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}
