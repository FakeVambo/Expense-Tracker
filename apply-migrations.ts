import { createClient } from '@libsql/client';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
dotenv.config();

async function runMigrations() {
  const url = process.env.TURSO_DATABASE_URL!;
  const token = process.env.TURSO_AUTH_TOKEN!;

  const client = createClient({
    url,
    authToken: token,
  });

  console.log('Loading migration file...');
  const sqlFile = path.resolve(process.cwd(), 'drizzle', '0000_great_maelstrom.sql');
  const sqlContent = fs.readFileSync(sqlFile, 'utf8');
  const statements = sqlContent.split('--> statement-breakpoint');

  console.log('Running migrations...');
  for (const statement of statements) {
    const trimmed = statement.trim();
    if (trimmed) {
      console.log('Executing:', trimmed.substring(0, 50) + '...');
      try {
        await client.execute(trimmed);
      } catch (e: any) {
        if (e.message.includes('already exists')) {
          console.log('Table/Index already exists, skipping...');
        } else {
          console.error('Statement failed!');
          throw e;
        }
      }
    }
  }
  console.log('Migrations complete!');
}

runMigrations().catch(e => {
  console.error('Migration failed:', e);
  process.exit(1);
});
