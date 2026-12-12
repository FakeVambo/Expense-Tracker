import { sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').unique().notNull(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull(),
});

export const sessions = sqliteTable(
  'sessions',
  {
    id: text('id').primaryKey(), // SHA-256 hex digest of session token
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: text('expires_at').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('sessions_user_id_idx').on(table.userId)]
);

export const authRateLimits = sqliteTable('auth_rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  resetAt: integer('reset_at').notNull(),
});

export const monthlyBudgets = sqliteTable(
  'monthly_budgets',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    month: text('month').notNull(), // "2025-07"
    amountReceived: real('amount_received').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [uniqueIndex('monthly_budgets_user_month_unique').on(table.userId, table.month)]
);

export const expenses = sqliteTable(
  'expenses',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    date: text('date').notNull(), // ISO date
    month: text('month').notNull(), // "2025-07"
    shop: text('shop').notNull(),
    item: text('item').notNull(),
    category: text('category').notNull(),
    amount: real('amount').notNull(),
    reportedAmount: real('reported_amount').notNull(),
    notes: text('notes'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('expenses_user_month_idx').on(table.userId, table.month)]
);

export const fixedExpenses = sqliteTable(
  'fixed_expenses',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    month: text('month').notNull(),
    label: text('label').notNull(),
    amount: real('amount').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('fixed_expenses_user_month_idx').on(table.userId, table.month)]
);

export const shops = sqliteTable(
  'shops',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
  },
  (table) => [uniqueIndex('shops_user_name_unique').on(table.userId, table.name)]
);

export const categories = sqliteTable(
  'categories',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
  },
  (table) => [uniqueIndex('categories_user_name_unique').on(table.userId, table.name)]
);

export const debts = sqliteTable(
  'debts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').$type<'borrowed' | 'lent'>().notNull(),
    person: text('person').notNull(),
    amount: real('amount').notNull(),
    description: text('description'),
    date: text('date').notNull(),
    settled: integer('settled').default(0).notNull(), // 0 or 1
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('debts_user_id_idx').on(table.userId)]
);

export const income = sqliteTable(
  'income',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    date: text('date').notNull(),
    month: text('month').notNull(),
    source: text('source').notNull(),
    amount: real('amount').notNull(),
    reportedAmount: real('reported_amount').notNull(),
    notes: text('notes'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('income_user_month_idx').on(table.userId, table.month)]
);
