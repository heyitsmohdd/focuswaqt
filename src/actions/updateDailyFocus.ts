'use server';

import { sql } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { dailyFocus } from '@/db/schema';
import { headers } from 'next/headers';

export async function updateDailyFocus(minutes: number, tasksCompleted: number = 0) {
    try {
        const session = await auth.api.getSession({ headers: await headers() });

        if (!session?.user) return { success: false, error: 'Not authenticated' };

        const today = new Date().toISOString().split('T')[0];

        await db
            .insert(dailyFocus)
            .values({
                userId: session.user.id,
                date: today,
                focusMinutes: minutes,
                sessionsCompleted: 1,
                tasksCompleted,
            })
            .onConflictDoUpdate({
                target: [dailyFocus.userId, dailyFocus.date],
                set: {
                    focusMinutes: sql`${dailyFocus.focusMinutes} + ${minutes}`,
                    sessionsCompleted: sql`${dailyFocus.sessionsCompleted} + 1`,
                    tasksCompleted: sql`${dailyFocus.tasksCompleted} + ${tasksCompleted}`,
                },
            });

        return { success: true };
    } catch {
        return { success: false, error: 'Failed to update focus data' };
    }
}
