'use server';

import { prisma } from '@/lib/prisma';

/**
 * Creates a new Lecture session in the database if it doesn't exist.
 */
export async function createSession(sessionId: string, lecturer: string, lecturerId: string, topic: string) {
    try {
        const normalizedId = sessionId.toUpperCase();
        const existing = await prisma.lecture.findUnique({
            where: { sessionId: normalizedId }
        });

        if (!existing) {
            await prisma.lecture.create({
                data: {
                    sessionId: normalizedId,
                    lecturer: lecturer,
                    lecturerId: lecturerId,
                    topic: topic
                }
            });
        }
        return true;
    } catch (e) {
        console.error("Failed to create session in Database:", e);
        return false;
    }
}

/**
 * Verifies if a given session ID exists in the database.
 */
export async function verifySession(sessionId: string) {
    try {
        const normalizedId = sessionId.toUpperCase();
        const existing = await prisma.lecture.findUnique({
            where: { sessionId: normalizedId }
        });

        return !!existing;
    } catch (e) {
        console.error("Failed to verify session in Database:", e);
        return false;
    }
}

/**
 * Fetches all session data including history for a specific roomId.
 */
export async function getSessionData(sessionId: string) {
    try {
        const normalizedId = sessionId.toUpperCase();
        const lecture = await prisma.lecture.findUnique({
            where: { sessionId: normalizedId },
            include: {
                transcriptions: { orderBy: { timestamp: 'asc' } },
                translations: { orderBy: { timestamp: 'asc' } },
                brailleLogs: { orderBy: { timestamp: 'asc' } },
                signLogs: { orderBy: { timestamp: 'asc' } }
            }
        });
        return lecture;
    } catch (e) {
        console.error("Failed to fetch session data:", e);
        return null;
    }
}
