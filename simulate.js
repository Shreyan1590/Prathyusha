/**
 * EduVerse Live Lecture Simulation Script
 * 
 * This script connects to the local Socket.io server and floods the 'audio_chunk' event 
 * exactly as the Teacher Dashboard would, effectively simulating a live classroom
 * to test the parallel transcription workers.
 *
 * Usage:
 * 1. Start the server: `npm run dev`
 * 2. Run this script in another terminal: `node simulate.js`
 * 3. Open a browser to `http://localhost:3000/classroom/TEST12` to see the live updates!
 */

const { io } = require('socket.io-client');

const SOCKET_URL = 'http://localhost:3000';
const SESSION_ID = 'TEST12';

const socket = io(SOCKET_URL, {
    transports: ['websocket'],
});

const DEMO_TRANSCRIPT = [
    "Hello students, welcome to today's science lecture.",
    "Today we are going to learn about the sun and water.",
    "The sun is a very good source of energy for all living things.",
    "If you open your book, you can see how plants use water.",
    "A good student will always read and learn from the book.",
    "Thank you for attending the science class."
];

socket.on('connect', () => {
    console.log(`Connected to Socket.io server natively as ${socket.id}`);
    console.log(`Started simulation for Session ID: ${SESSION_ID}`);

    // Pretend to be a teacher joining the room
    socket.emit('join-session', SESSION_ID);

    let index = 0;

    // Broadcast a new sentence every 4 seconds to mimic natural speaking speed
    const interval = setInterval(() => {
        if (index >= DEMO_TRANSCRIPT.length) {
            clearInterval(interval);
            console.log('Simulation complete. Closing socket...');
            setTimeout(() => socket.disconnect(), 2000);
            return;
        }

        const text = DEMO_TRANSCRIPT[index];
        console.log(`[TEACHER SIMULATOR] Emitting chunk: "${text}"`);

        // Simulate the Web Speech API output event
        socket.emit('audio_chunk', { sessionId: SESSION_ID, text });

        index++;
    }, 4000); // 4 seconds interval to give time to watch the animations happen
});

socket.on('disconnect', () => {
    console.log('Disconnected from simulator.');
});

// Since the simulator sits in the same room, we can optionally listen to the replies to 
// measure server roundtrip latency.
socket.on('braille_update', () => console.log(' -> Received Braille Update from Server'));
socket.on('sign_update', () => console.log(' -> Received Sign Update from Server'));
socket.on('translation_update', () => console.log(' -> Received Tribal Update from Server'));
