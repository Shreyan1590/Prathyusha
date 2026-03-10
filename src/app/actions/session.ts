'use server';

import { prisma } from '@/lib/prisma';

/**
 * Creates a new Lecture session in the database if it doesn't exist.
 */
export async function createSession(sessionId: string) {
    try {
        const normalizedId = sessionId.toUpperCase();
        const existing = await prisma.lecture.findUnique({
            where: { sessionId: normalizedId }
        });

        if (!existing) {
            await prisma.lecture.create({
                data: {
                    sessionId: normalizedId,
                    lecturer: 'Teacher', // Hardcoded for demo/MVP
                    topic: 'Live Classroom Session'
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
