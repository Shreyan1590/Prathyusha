'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

/**
 * Fetches the history of lectures for a specific teacher.
 */
export async function getTeacherHistory(facultyId: string) {
    try {
        const history = await prisma.lecture.findMany({
            where: { lecturerId: facultyId },
            orderBy: { startedAt: 'desc' },
            include: {
                _count: {
                    select: { transcriptions: true }
                }
            }
        });
        return history;
    } catch (e) {
        console.error("Failed to fetch teacher history:", e);
        return [];
    }
}

/**
 * Fetches the history of lectures for a student based on session IDs they've joined.
 * In a real app with auth, this would be based on a studentId.
 */
export async function getStudentHistory(sessionIds: string[]) {
    try {
        const history = await prisma.lecture.findMany({
            where: { sessionId: { in: sessionIds } },
            orderBy: { startedAt: 'desc' },
            include: {
                _count: {
                    select: { transcriptions: true }
                }
            }
        });
        return history;
    } catch (e) {
        console.error("Failed to fetch student history:", e);
        return [];
    }
}

/**
 * Fetches full details of a past lecture.
 */
export async function getLectureFullDetails(sessionId: string) {
    try {
        const lecture = await prisma.lecture.findUnique({
            where: { sessionId: sessionId.toUpperCase() },
            include: {
                transcriptions: { orderBy: { timestamp: 'asc' } },
                translations: { orderBy: { timestamp: 'asc' } },
                brailleLogs: { orderBy: { timestamp: 'asc' } },
                signLogs: { orderBy: { timestamp: 'asc' } }
            }
        });
        return lecture;
    } catch (e) {
        console.error("Failed to fetch lecture details:", e);
        return null;
    }
}

/**
 * Ends a session and saves summary/notes.
 */
export async function endSession(sessionId: string, summary: string, notes: string) {
    try {
        const updated = await prisma.lecture.update({
            where: { sessionId: sessionId.toUpperCase() },
            data: {
                endedAt: new Date(),
                summary: summary,
                notes: notes
            }
        });
        revalidatePath('/dashboard/history');
        return updated;
    } catch (e) {
        console.error("Failed to end session:", e);
        return null;
    }
}
