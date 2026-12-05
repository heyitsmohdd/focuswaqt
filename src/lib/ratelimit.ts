import { and, count, eq, lt } from 'drizzle-orm';
import { db } from '@/db';
import { rateLimits } from '@/db/schema';

const RATE_LIMIT_CONFIG = {
    auth: { limit: 5, windowSeconds: 60 },
    streak: { limit: 60, windowSeconds: 60 },
} as const;

export async function checkRateLimit(identifier: string, type: 'auth' | 'streak'): Promise<boolean> {
    const { limit, windowSeconds } = RATE_LIMIT_CONFIG[type];
    const key = `${type}:${identifier}`;
    const now = Date.now();
    const windowStart = now - windowSeconds * 1000;

    try {
        await db
            .delete(rateLimits)
            .where(and(eq(rateLimits.key, key), lt(rateLimits.timestamp, windowStart)));

        const countRows = await db
            .select({ count: count() })
            .from(rateLimits)
            .where(eq(rateLimits.key, key));

        const currentCount = countRows[0]?.count ?? 0;

        if (currentCount >= limit) return false;

        await db.insert(rateLimits).values({ key, timestamp: now });

        return true;
    } catch {
        return true;
    }
}
