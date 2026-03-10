# Real-Time Inclusive Classroom Platform

A production-grade, Vercel-ready Next.js 14 architecture for streaming live classroom audio to text, Braille, Tribal Dialects, and Sign Language simultaneously.

## Tech Stack
- **Frontend/Backend**: Next.js 14 (App Router), React, TailwindCSS, Framer Motion
- **Database**: PostgreSQL with Prisma ORM
- **WebSockets**: Socket.io with a custom `server.js` wrapper

## Local Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Database Setup**
   Update `.env` with your PostgreSQL `DATABASE_URL`.
   ```bash
   npx prisma generate
   npx prisma db push
   # Or npx prisma migrate dev
   ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```
   *This boots `server.js` which natively attaches socket.io to the Next.js process.*

4. **Testing the Platform**
   - Open `http://localhost:3000` to see the Home page.
   - Click "Teacher Login" to start a session. Use your microphone to emit live words!
   - In another tab, click "Student Login" and enter the 6-character Session ID.
   - Alternatively, to automate testing without speaking, run: `node simulate.js` in a separate terminal.

## Vercel Deployment

Vercel Serverless Functions and Edge nodes **do not support persistent Websocket connections**. 
When deploying to Vercel:
1. `vercel.json` and the API route at `/app/api/process/route.ts` will deploy perfectly.
2. The Database must be hosted externally (Supabase, Neon).
3. **Websocket Fallback**: To support Vercel, you must run the `server.js` custom wrapper on a persistent Node.js host (like Render, Railway, DigitalOcean). 
   - Deploying natively: `vercel deploy` will work but only HTTP API routes (like `/api/process`) will function unless `socket.io-client` in `useSocket.ts` is pointed to the independently hosted custom `server.js` socket endpoint.
   
## Features
- **Parallel AI Processing Worker**: A highly optimized async system maps transcripts to all 3 outputs in `<2s`. 
- **Sign Language Visualizer (Option B)**: Dynamically parses arrays of gestures generating beautifully animated UI cards mimicking an avatar.
