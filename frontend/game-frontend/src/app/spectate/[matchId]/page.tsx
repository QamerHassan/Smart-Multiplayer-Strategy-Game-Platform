"use client";

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import * as signalR from '@microsoft/signalr';
import GalaxyBoard from '@/components/GalaxyBoard';
import { Eye, Shield, Users, Info, ArrowLeft } from 'lucide-react';

export default function SpectatePage({ params }: { params: Promise<{ matchId: string }> }) {
    const { matchId } = use(params);
    const [gameState, setGameState] = useState<any>(null);
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5110';

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(`${baseUrl}/gameHub`, {
                accessTokenFactory: () => token || ''
            })
            .withAutomaticReconnect()
            .build();

        newConnection.start()
            .then(() => {
                newConnection.invoke("SpectateMatch", matchId);
                setConnection(newConnection);
            })
            .catch(err => console.error("Spectator Link Failed:", err));

        newConnection.on("GameStateUpdate", (state) => {
            setGameState(state);
        });

        return () => {
            newConnection.stop();
        };
    }, [matchId]);

    if (!gameState) return (
        <div className="h-screen bg-[#050510] flex flex-col items-center justify-center font-mono text-blue-500">
            <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
            SYNCHRONIZING SPECTATOR LINK...
        </div>
    );

    const redPlayer = gameState.players[0]?.username || "SQUAD-A";
    const bluePlayer = gameState.players[1]?.username || "SQUAD-B";

    return (
        <div className="h-screen w-screen overflow-hidden bg-black relative">
            {/* 3D Map */}
            <GalaxyBoard
                gameState={gameState}
                playerId={null} // No player ID means no interactive highlights for "me"
                onMove={() => { }} // No moves allowed
            />

            {/* Spectator Overlay */}
            <div className="absolute top-0 inset-x-0 p-8 flex justify-between items-start pointer-events-none">
                <div className="bg-black/60 backdrop-blur-md border border-white/10 p-6 rounded-3xl pointer-events-auto">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                        <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">{redPlayer}</h2>
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Offensive Stance Detected</div>
                </div>

                <div className="flex flex-col items-center gap-4">
                    <div className="bg-blue-600 px-6 py-2 rounded-full text-white font-black text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20">
                        <Eye size={16} /> LIVE SPECTATOR FEED
                    </div>
                    <div className="bg-black/40 backdrop-blur text-white/60 px-4 py-1 rounded-lg text-[10px] font-mono border border-white/5">
                        MATCH ID: {matchId.substring(0, 8)}...
                    </div>
                </div>

                <div className="bg-black/60 backdrop-blur-md border border-white/10 p-6 rounded-3xl text-right pointer-events-auto">
                    <div className="flex items-center gap-4 mb-2 justify-end">
                        <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">{bluePlayer}</h2>
                        <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Defensive Bio-Signatures Normal</div>
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-8 left-8 flex gap-4 pointer-events-auto">
                <button onClick={() => router.back()} className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white transition-all flex items-center gap-2 font-black text-xs">
                    <ArrowLeft size={16} /> ABORT FEED
                </button>
            </div>

            {/* War Room Info */}
            <div className="absolute bottom-8 right-8 bg-black/80 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] w-80">
                <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Info size={14} /> Tactical Analysis
                </h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-bold uppercase">Game Tick</span>
                        <span className="text-white font-mono">{gameState.tick}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-bold uppercase">Active Fleets</span>
                        <span className="text-white font-mono">{gameState.fleets.length}</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: '45%' }} />
                    </div>
                    <p className="text-[10px] text-gray-500 leading-relaxed italic">
                        Neural link synchronization steady. Spectator telemetry is currently restricted to Class-3 visual data.
                    </p>
                </div>
            </div>
        </div>
    );
}
