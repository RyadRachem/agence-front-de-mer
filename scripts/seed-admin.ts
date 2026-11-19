import { readFileSync } from 'fs';
import { resolve } from 'path';
import bcrypt from 'bcryptjs';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import { admins } from '../lib/db/schema';

// Load .env file manually
function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), '.env');
    const envContent = readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env file not found, rely on existing env vars
  }
}

loadEnv();

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const databaseUrl = process.env.DATABASE_URL;

  if (!email || !password) {
    console.error('❌ ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans .env');
    process.exit(1);
  }

  if (!databaseUrl) {
    console.error('❌ DATABASE_URL doit être défini dans .env');
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql);

  const passwordHash = await bcrypt.hash(password, 12);

  // Upsert: update if exists, create if not
  const [existing] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email.toLowerCase()))
    .limit(1);

  if (existing) {
    await db
      .update(admins)
      .set({ passwordHash })
      .where(eq(admins.id, existing.id));
    console.log(`✅ Admin mis à jour : ${email}`);
  } else {
    await db.insert(admins).values({
      email: email.toLowerCase(),
      passwordHash,
    });
    console.log(`✅ Admin créé : ${email}`);
  }

  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('❌ Erreur lors du seed :', err);
  process.exit(1);
});
