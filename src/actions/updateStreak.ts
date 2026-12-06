'use server';

import { and, eq, isNull, lt, or, sql } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { checkRateLimit } from '@/lib/ratelimit';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { headers } from 'next/headers';

interface Profile {
    id: string;
    current_streak: number;
    longest_streak: number;
    last_study_date: string | null;
    updated_at: string;
}

interface UpdateStreakResult {
    success: boolean;
    profile?: Profile;
    error?: string;
}

type ProfileRow = typeof profiles.$inferSelect;

function toProfile(row: ProfileRow): Profile {
    return {
        id: row.id,
        current_streak: row.currentStreak,
        longest_streak: row.longestStreak,
        last_study_date: row.lastStudyDate,
        updated_at: row.updatedAt,
    };
}

export async function updateStreak(): Promise<UpdateStreakResult> {
    try {
        const session = await auth.api.getSession({ headers: await headers() });

        if (!session?.user) return { success: false, error: 'User not authenticated' };

        const allowed = await checkRateLimit(session.user.id, 'streak');
        if (!allowed) return { success: false, error: 'You are doing that too fast. Please wait a moment.' };

        const profileRows = await db
            .select()
            .from(profiles)
            .where(eq(profiles.id, session.user.id))
            .limit(1);

        if (!profileRows[0]) {
            return { success: false, error: 'Failed to fetch profile' };
        }

        const profile = toProfile(profileRows[0]);

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString().split('T')[0];

        let newStreak = 1;
        let shouldUpdate = true;

        if (profile.last_study_date) {
            const lastStudyDate = new Date(profile.last_study_date);
            lastStudyDate.setHours(0, 0, 0, 0);
            const lastStudyStr = lastStudyDate.toISOString().split('T')[0];

            if (lastStudyStr === todayStr) {
                shouldUpdate = false;
                newStreak = profile.current_streak;
            } else {
                const diffTime = today.getTime() - lastStudyDate.getTime();
                const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

                newStreak = diffDays === 1 ? (profile.current_streak || 0) + 1 : 1;
            }
        }

        if (!shouldUpdate) return { success: true, profile };

        const newLongestStreak = Math.max(profile.longest_streak || 0, newStreak);

        const updatedRows = await db
            .update(profiles)
            .set({
                currentStreak: newStreak,
                longestStreak: newLongestStreak,
                lastStudyDate: todayStr,
                updatedAt: sql`NOW()`,
            })
            .where(
                and(
                    eq(profiles.id, session.user.id),
                    or(isNull(profiles.lastStudyDate), lt(profiles.lastStudyDate, todayStr))
                )
            )
            .returning();

        if (!updatedRows[0]) {
            const currentRows = await db
                .select()
                .from(profiles)
                .where(eq(profiles.id, session.user.id))
                .limit(1);
            return { success: true, profile: currentRows[0] ? toProfile(currentRows[0]) : profile };
        }

        return { success: true, profile: toProfile(updatedRows[0]) };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}
