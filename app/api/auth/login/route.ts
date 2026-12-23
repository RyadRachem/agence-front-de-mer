import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db/client';
import { admins } from '@/lib/db/schema';
import { createSession } from '@/lib/auth';
import { rateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/client-ip';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

// bcrypt hash of a random string nobody knows (cost 12, like real hashes)
const DUMMY_HASH = '$2a$12$ZfO9gZhmt1oRGPoGlwT28OrqY9EdFT71zqas5V6FClJuFD7foOWpS';

function tooManyAttempts() {
  return NextResponse.json(
    { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
    { status: 429 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const ip = clientIp(request.headers);

    if (!rateLimit(`login_ip_${ip}`).success) {
      return tooManyAttempts();
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect.' },
        { status: 401 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    // A second limit per account: guessing one admin's password from
    // many addresses is slowed down too.
    if (!rateLimit(`login_email_${email}`).success) {
      return tooManyAttempts();
    }

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email))
      .limit(1);

    // Compare against a dummy hash when the email is unknown, so the
    // answer takes as long as for a real account and the response time
    // doesn't reveal which emails are admins.
    const passwordMatch = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !passwordMatch) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect.' },
        { status: 401 }
      );
    }

    await createSession(admin.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login error', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue. Veuillez réessayer.' },
      { status: 500 }
    );
  }
}
