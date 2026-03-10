const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = createServer(async (req, res) => {
        try {
            const parsedUrl = parse(req.url, true);
            await handle(req, res, parsedUrl);
        } catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('internal server error');
        }
    });

    const io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        socket.on('join-session', (sessionId) => {
            socket.join(sessionId);
            console.log(`Socket ${socket.id} joined session ${sessionId}`);
        });

        socket.on('leave-session', (sessionId) => {
            socket.leave(sessionId);
        });

        // Handle incoming audio chunk / transcription updates from Teacher
        socket.on('audio_chunk', async (data) => {
            const { sessionId, text } = data;

            // 1. Instantly Broadcast the original raw transcription
            io.to(sessionId).emit('transcription_update', { text });

            // 2. Call Next.js App Router API to process AI logic over TS compiled endpoints
            try {
                const fetch = (await import('node-fetch')).default || globalThis.fetch;
                const res = await fetch(`http://localhost:${port}/api/process`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sessionId, text })
                });

                const results = await res.json();

                if (results.success !== false) {
                    // 3. Broadcast processed AI payload back to 4-panel UI
                    io.to(sessionId).emit('braille_update', { text: results.braille });
                    io.to(sessionId).emit('sign_update', { sequence: results.signs });

                    if (results.translations && Array.isArray(results.translations)) {
                        results.translations.forEach((tr) => {
                            io.to(sessionId).emit('translation_update', { language: tr.lang, text: tr.text });
                        });
                    }
                }
            } catch (e) {
                console.error('Failed to bridge websocket to Next.js API /process', e);
            }
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    server.listen(port, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
        console.log(`> Custom Socket.IO Next.js Wrapper Active`);
    });
});
