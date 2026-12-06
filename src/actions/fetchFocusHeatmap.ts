'use server';

import { and, asc, eq, gte } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { dailyFocus } from '@/db/schema';
import { headers } from 'next/headers';

export interface FocusDay {
    date: string;
    focus_minutes: number;
    sessions_completed: number;
    tasks_completed: number;
}

export async function fetchFocusHeatmap(days: number = 365): Promise<FocusDay[]> {
    try {
        const session = await auth.api.getSession({ headers: await headers() });

        if (!session?.user) return [];

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const startDateStr = startDate.toISOString().split('T')[0];

        const rows = await db
            .select({
                date: dailyFocus.date,
                focusMinutes: dailyFocus.focusMinutes,
                sessionsCompleted: dailyFocus.sessionsCompleted,
                tasksCompleted: dailyFocus.tasksCompleted,
            })
            .from(dailyFocus)
            .where(and(eq(dailyFocus.userId, session.user.id), gte(dailyFocus.date, startDateStr)))
            .orderBy(asc(dailyFocus.date));

        return rows.map((row) => ({
            date: row.date,
            focus_minutes: row.focusMinutes,
            sessions_completed: row.sessionsCompleted,
            tasks_completed: row.tasksCompleted,
        }));
    } catch {
        return [];
    }
}
