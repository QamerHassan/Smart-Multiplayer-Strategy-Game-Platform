"use client";

import { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';

const LOG_ALLOW_RECON = "stopped during negotiation";

export default function useSignalR(hubPath: string = '/gameHub') {
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5110';

        const url = `${baseUrl}${hubPath}`;


        // Custom logger to suppress known transient errors
        const customLogger = {
            log: (logLevel: signalR.LogLevel, message: string) => {
                // Suppress common transient errors that don't need user attention
                const suppressPatterns = [
                    LOG_ALLOW_RECON,
                    'WebSocket closed with status code: 1006',
                    'Connection disconnected with error',
                    'Server returned an error on close',
                    'no reason given'
                ];

                if (suppressPatterns.some(pattern => message.includes(pattern))) {
                    return; // Silently ignore
                }

                // Map to console
                switch (logLevel) {
                    case signalR.LogLevel.Error: console.error(message); break;
                    case signalR.LogLevel.Warning: console.warn(message); break;
                    case signalR.LogLevel.Information: console.info(message); break;
                    default: console.log(message);
                }
            }
        };

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(url, {
                accessTokenFactory: () => token || ''
            })
            .withAutomaticReconnect()
            .configureLogging(customLogger) // Use our filter
            .build();

        let isMounted = true;
        let isConnecting = false;

        const startConnection = async () => {
            if (isConnecting || newConnection.state !== signalR.HubConnectionState.Disconnected) return;
            isConnecting = true;

            try {
                await newConnection.start();
                if (!isMounted) {
                    await newConnection.stop();
                    return;
                }
                console.log(`📡 SignalR: ${hubPath} Active`);
                setConnection(newConnection);
                setIsConnected(true);
            } catch (err: any) {
                if (isMounted && !err.message?.includes(LOG_ALLOW_RECON)) {
                    console.warn('📡 SignalR Failure (quiet):', err);
                }
            } finally {

                isConnecting = false;
            }
        };

        startConnection();

        return () => {
            isMounted = false;
            const gracefulStop = async () => {
                if (newConnection.state !== signalR.HubConnectionState.Disconnected) {
                    try {
                        await newConnection.stop();
                    } catch { /* Silent fail on unmount */ }
                }
            };
            gracefulStop();
        };
    }, [hubPath]);

    return { connection, isConnected };
}
