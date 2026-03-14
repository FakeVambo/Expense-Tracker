import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const monthlyBudgets = sqliteTable('monthly_budgets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  month: text('month').unique().notNull(), // "2025-07"
  amountReceived: real('amount_received').notNull(),
  createdAt: text('created_at').notNull(),
});

export const expenses = sqliteTable('expenses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(), // ISO date
  month: text('month').notNull(), // "2025-07"
  shop: text('shop').notNull(),
  item: text('item').notNull(),
  category: text('category').notNull(),
  amount: real('amount').notNull(),
  reportedAmount: real('reported_amount').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});

export const fixedExpenses = sqliteTable('fixed_expenses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  month: text('month').notNull(),
  label: text('label').notNull(),
  amount: real('amount').notNull(),
  createdAt: text('created_at').notNull(),
});

export const shops = sqliteTable('shops', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').unique().notNull(),
});

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').unique().notNull(),
});

export const debts = sqliteTable('debts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  type: text('type').$type<'borrowed' | 'lent'>().notNull(),
  person: text('person').notNull(),
  amount: real('amount').notNull(),
  description: text('description'),
  date: text('date').notNull(),
  settled: integer('settled').default(0).notNull(), // 0 or 1
  createdAt: text('created_at').notNull(),
});
export const income = sqliteTable('income', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  month: text('month').notNull(),
  source: text('source').notNull(),
  amount: real('amount').notNull(),
  reportedAmount: real('reported_amount').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});
