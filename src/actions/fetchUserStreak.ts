'use server';

import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { headers } from 'next/headers';

export async function fetchUserStreak(): Promise<number> {
    try {
        const session = await auth.api.getSession({ headers: await headers() });

        if (!session?.user) return 0;

        const rows = await db
            .select({ currentStreak: profiles.currentStreak })
            .from(profiles)
            .where(eq(profiles.id, session.user.id))
            .limit(1);

        return rows[0]?.currentStreak ?? 0;
    } catch {
        return 0;
    }
}
