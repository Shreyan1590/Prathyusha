import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const useSocket = () => {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!socket) {
            // Connect to the same origin (custom server handling /socket.io)
            socket = io({
                path: '/socket.io',
                transports: ['websocket', 'polling']
            });

            socket.on('connect', () => {
                setIsConnected(true);
                console.log('Socket connected:', socket?.id);
            });

            socket.on('disconnect', () => {
                setIsConnected(false);
                console.log('Socket disconnected');
            });
        }

        return () => {
            // We don't necessarily disconnect on unmount of a single hook instance
            // if we want to share the socket across the app, but usually it's fine.
        };
    }, []);

    return { socket, isConnected };
};
