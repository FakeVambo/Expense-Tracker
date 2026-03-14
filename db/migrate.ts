import { db } from './index';
import { shops, categories } from './schema';
import * as dotenv from 'dotenv';
dotenv.config();

async function main() {
  console.log('Seeding default data...');

  const defaultShops = ["Shajahan", "Pachakada", "Abees", "Ikkakada"];
  const defaultCategories = ["Food & Drink", "Stationery", "Transport", "Personal", "Other"];

  try {
    for (const name of defaultShops) {
      await db.insert(shops).values({ name }).onConflictDoNothing();
    }
    console.log('Shops seeded.');

    for (const name of defaultCategories) {
      await db.insert(categories).values({ name }).onConflictDoNothing();
    }
    console.log('Categories seeded.');

    console.log('Seeding complete!');
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

main();
