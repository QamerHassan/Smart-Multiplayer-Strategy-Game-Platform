"use client";

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import GalaxyBoard from '@/components/GalaxyBoard';
import TechTree from '@/components/TechTree';
import ChatBox from '@/components/ChatBox';
import SoundToggle from '@/components/SoundToggle';
import LoadingScreen from '@/components/LoadingScreen';
import CommentaryTicker from '@/components/CommentaryTicker';
import useSignalR from '@/hooks/useSignalR';
import soundManager from '@/lib/SoundManager';
import { Activity, Shield, Zap, BrainCircuit, X } from 'lucide-react';


interface PlayerState {
    connectionId: string;
    username: string;
    team: string;
    researchPoints: number;
    technologies: string[];
}

interface GameState {
    matchId: string;
    tick: number;
    nodes: Node[];
    fleets: Fleet[];
    hazards: MapHazard[];
    players: PlayerState[];
}

interface MapHazard {
    type: string;
    x: number;
    y: number;
    radius: number;
}


interface Node {
    id: string;
    owner: string;
    strength: number;
    maxStrength: number;
    growthRate: number;
    x: number;
    y: number;
    radius: number;
}

interface Fleet {
    id: string;
    owner: string;
    strength: number;
    sourceNodeId: string;
    targetNodeId: string;
    progress: number;
    type?: string;
}

export default function GamePage({ params }: { params: Promise<{ id: string }> }) {
    const { id: matchId } = use(params);
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [playerId, setPlayerId] = useState<string | null>(null);
    const [username, setUsername] = useState<string | null>(null);
    const [isTechOpen, setIsTechOpen] = useState(false);

    // Ability & Fleet State
    const [targetingAbility, setTargetingAbility] = useState<string | null>(null);
    const [gameOver, setGameOver] = useState<string | null>(null);
    const [mmrChanges, setMmrChanges] = useState<any>(null);
    const [selectedFleetType, setSelectedFleetType] = useState<string>('Standard');
    const [advisorMessage, setAdvisorMessage] = useState<string | null>(null);
    const [showAdvisor, setShowAdvisor] = useState(false);
    const [commentary, setCommentary] = useState("");


    const { connection, isConnected } = useSignalR('/gameHub');
    const router = useRouter();

    const currentPlayer = gameState?.players.find(p => p.username === username);

    // 1. Get Player ID from token
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setPlayerId(payload.nameid || payload.sub);
            setUsername(payload.unique_name || payload.name || "Unknown");
        } catch (e) {
            console.warn("Invalid token (quiet):", e);

            router.push('/login');
        }
    }, [router]);

    // 2. Setup SignalR Listeners
    useEffect(() => {
        if (!connection || !isConnected || !matchId) return;

        console.log("Joining Match Group: " + matchId);
        connection.invoke("JoinGame", matchId).catch(err => console.warn(err));


        connection.on("GameStateUpdate", (state: GameState) => {
            setGameState(state);
        });

        connection.on("TechUnlocked", (techId: string) => {
            // Tech unlocked - could add sound here later
        });

        connection.on("GameOver", (winner: string, mmrData: any) => {
            setGameOver(winner);
            setMmrChanges(mmrData);
            // Play victory/defeat sound
            import('@/lib/SoundManager').then(({ default: sm }) => {
                sm.play(winner === username ? 'victory' : 'defeat', 0.6);
            });
        });

        connection.on("ReceiveAdvisorMessage", (message: string) => {
            setAdvisorMessage(message);
            setShowAdvisor(true);
        });

        connection.on("ReceiveCommentary", (message: string) => {
            setCommentary(message);
        });


        // Cleanup
        return () => {
            connection.off("GameStateUpdate");
            connection.off("TechUnlocked");
            connection.off("GameOver");
            connection.off("ReceiveAdvisorMessage");
            connection.invoke("LeaveGame", matchId).catch(err => console.warn(err));


            soundManager.stopMusic();
        };
    }, [connection, isConnected, matchId, username]);

    // 3. Game Actions
    const sendMove = (sourceId: string, targetId: string, type: string) => {
        if (!connection) return;
        soundManager.playLaunch();
        // Backend SendMove expects (Guid matchId, int fromNodeId, int toNodeId, double percent, string fleetType)
        connection.invoke("SendMove", matchId, parseInt(sourceId), parseInt(targetId), 50.0, type)
            .catch((err: unknown) => console.warn(err));
    };


    const handleResearch = (techId: string) => {
        if (!connection) return;
        connection.invoke("ResearchTech", matchId, techId)
            .catch((err: unknown) => console.warn(err));
    };

    const activateAbility = (abilityId: string) => {
        setTargetingAbility(abilityId);
    };

    const handleTargetSelect = (nodeId: string) => {
        if (!connection || !targetingAbility) return;

        connection.invoke("ActivateAbility", matchId, targetingAbility, parseInt(nodeId))
            .then((success: boolean) => {
                setTargetingAbility(null);
            })
            .catch(err => {
                console.warn(err);
            });
    };

    if (!gameState) {
        return <LoadingScreen message="UPDATING NEURAL LINK..." />;
    }

    return (
        <div className="flex flex-col h-screen bg-black text-white overflow-hidden relative">
            {/* Game Over Overlay */}
            {gameOver && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur flex items-center justify-center z-50 pointer-events-auto">
                    <div className="bg-gradient-to-br from-purple-900/90 to-black/90 p-12 rounded-2xl border-2 border-purple-500/50 shadow-2xl shadow-purple-500/30 max-w-2xl">
                        <h1 className="text-6xl font-bold mb-6 text-center">
                            {gameOver === username ? (
                                <span className="text-green-400 animate-pulse">VICTORY!</span>
                            ) : (
                                <span className="text-red-400">DEFEAT</span>
                            )}
                        </h1>
                        <p className="text-2xl text-gray-300 text-center mb-8">
                            <span className="text-yellow-400 font-bold">{gameOver}</span> has conquered the galaxy
                        </p>

                        {mmrChanges && (
                            <div className="bg-black/40 p-6 rounded-lg mb-6 border border-white/10">
                                <h3 className="text-lg font-bold text-purple-300 mb-4 text-center">Rating Changes</h3>
                                <div className="space-y-3">
                                    {Object.entries(mmrChanges).map(([playerName, data]: [string, any]) => {
                                        const isWinner = playerName === gameOver;
                                        const mmrChange = isWinner ? +25 : -25;
                                        return (
                                            <div key={playerName} className="flex justify-between items-center p-3 bg-white/5 rounded">
                                                <span className={`font-bold ${playerName === username ? 'text-blue-300' : 'text-gray-300'}`}>
                                                    {playerName} {playerName === username && '(You)'}
                                                </span>
                                                <div className="flex items-center gap-3">
                                                    <span className={`font-mono font-bold ${mmrChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                        {mmrChange > 0 ? '+' : ''}{mmrChange} MMR
                                                    </span>
                                                    <span className={`px-2 py-1 rounded text-xs font-bold border ${data.rankTier === 'Diamond' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' :
                                                        data.rankTier === 'Platinum' ? 'bg-slate-400/20 text-slate-300 border-slate-400/30' :
                                                            data.rankTier === 'Gold' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                                                                data.rankTier === 'Silver' ? 'bg-gray-400/20 text-gray-300 border-gray-400/30' :
                                                                    'bg-orange-700/20 text-orange-400 border-orange-700/30'
                                                        }`}>
                                                        {data.rankTier}
                                                    </span>
                                                    <span className="text-gray-400 font-mono text-sm">{data.mmr}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <button
                            onClick={() => router.push('/lobby')}
                            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-lg transition-all text-xl shadow-lg shadow-purple-500/30"
                        >
                            Return to Lobby
                        </button>
                    </div>
                </div>
            )}

            {/* AI Commentary Ticker */}
            <CommentaryTicker message={commentary} />

            <div className="flex-1 relative">
                {/* 3D Galaxy Board */}
                <GalaxyBoard
                    gameState={gameState}
                    playerId={username || ''}
                    onMove={sendMove}
                    targetingMode={targetingAbility !== null}
                    onTargetSelect={handleTargetSelect}
                />
            </div>

            {/* Targeting Indicator */}
            {targetingAbility && (
                <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                    <div className="bg-red-500/80 text-white px-4 py-1 rounded-full animate-pulse font-bold text-shadow">
                        SELECT TARGET FOR {targetingAbility === 'shield_boost' ? 'SHIELD' : 'EMP'}
                    </div>
                </div>
            )}

            {/* Top HUD */}
            <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none flex justify-between items-start z-10">
                <div className="bg-black/60 backdrop-blur px-6 py-2 rounded-full border border-white/10 pointer-events-auto shadow-lg">
                    <span className="text-blue-300 font-bold">ALLIANCE</span> <span className="text-gray-500 mx-2">vs</span> <span className="text-red-400 font-bold">AXIS</span>
                </div>

                <div className="flex gap-4 pointer-events-auto">
                    <button
                        onClick={() => { soundManager.playUI(); setIsTechOpen(true); }}
                        className="flex items-center gap-3 bg-blue-600/20 backdrop-blur border border-blue-500/50 hover:bg-blue-600/40 text-blue-300 px-6 py-2 rounded-full transition-all group"
                    >
                        <div className="flex flex-col items-end leading-none">
                            <span className="text-xs text-blue-400 uppercase tracking-wider group-hover:text-blue-200">Research</span>
                            <span className="font-bold font-mono text-lg">{Math.floor(currentPlayer?.researchPoints || 0)} RP</span>
                        </div>
                        <div className="bg-blue-500 p-2 rounded-full text-white shadow-lg shadow-blue-500/50 group-hover:scale-110 transition-transform">
                            <Activity size={18} />
                        </div>
                    </button>
                </div>
            </div>

            {/* Side Panel (Fleet Logistics) */}
            <div className="absolute top-24 right-4 w-64 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg p-4 pointer-events-auto z-20">
                <h2 className="text-xs font-bold text-gray-500 mb-3 tracking-widest uppercase">Fleet Logistics</h2>

                <div className="flex flex-col gap-2 mb-4">
                    <button
                        onClick={() => setSelectedFleetType('Standard')}
                        className={`px-3 py-2 text-xs font-bold rounded flex justify-between items-center transition-all ${selectedFleetType === 'Standard' ? 'bg-blue-600 text-white border-l-4 border-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                    >
                        <span>STANDARD</span>
                        <span className="opacity-50">NORMAL</span>
                    </button>
                    <button
                        onClick={() => setSelectedFleetType('Interceptor')}
                        className={`px-3 py-2 text-xs font-bold rounded flex justify-between items-center transition-all ${selectedFleetType === 'Interceptor' ? 'bg-cyan-600 text-white border-l-4 border-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                    >
                        <span>INTERCEPTOR</span>
                        <span className="opacity-50">FAST</span>
                    </button>
                    <button
                        onClick={() => setSelectedFleetType('Cruiser')}
                        className={`px-3 py-2 text-xs font-bold rounded flex justify-between items-center transition-all ${selectedFleetType === 'Cruiser' ? 'bg-orange-600 text-white border-l-4 border-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                    >
                        <span>CRUISER</span>
                        <span className="opacity-50">SLOW</span>
                    </button>
                </div>

                <h2 className="text-xs font-bold text-gray-500 mb-3 tracking-widest uppercase">Sector Telemetry</h2>
                <div className="space-y-2 text-sm text-gray-300">
                    <div className="flex justify-between border-b border-white/5 pb-2">
                        <span className="text-gray-500">Tick Rate</span>
                        <span className="text-blue-400 font-mono">{gameState.tick}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                        <span className="text-gray-500">Local Systems</span>
                        <span className="text-white font-mono">{gameState.nodes.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Active Fleets</span>
                        <span className="text-white font-mono">{gameState.fleets.length}</span>
                    </div>
                </div>

                {/* AI Advisor Compact Block */}
                {advisorMessage && (
                    <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg animate-in fade-in slide-in-from-right-2">
                        <div className="flex items-center gap-2 mb-2">
                            <BrainCircuit size={14} className="text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Tactical Advisor</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-indigo-200 italic font-medium">"{advisorMessage}"</p>
                    </div>
                )}
            </div>


            {/* Ability Bar (Bottom) */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex gap-4 pointer-events-auto">
                {/* Shield Ability */}
                {currentPlayer?.technologies.includes('defense_1') && (
                    <button
                        onClick={() => activateAbility('shield_boost')}
                        className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all ${targetingAbility === 'shield_boost' ? 'bg-blue-500 border-white scale-110 shadow-[0_0_20px_rgba(59,130,246,0.5)]' : 'bg-black/60 border-blue-500/50 hover:border-blue-400'
                            }`}
                        title="Emergency Shield (80 RP)"
                    >
                        <Shield className="text-blue-400" />
                    </button>
                )}

                {/* EMP Ability */}
                {currentPlayer?.technologies.includes('growth_1') && (
                    <button
                        onClick={() => activateAbility('emp_blast')}
                        className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all ${targetingAbility === 'emp_blast' ? 'bg-purple-500 border-white scale-110 shadow-[0_0_20px_rgba(168,85,247,0.5)]' : 'bg-black/60 border-purple-500/50 hover:border-purple-400'
                            }`}
                        title="EMP Blast (50 RP)"
                    >
                        <Zap className="text-purple-400" />
                    </button>
                )}
            </div>

            <TechTree
                isOpen={isTechOpen}
                onClose={() => setIsTechOpen(false)}
                researchPoints={currentPlayer?.researchPoints || 0}
                unlockedTechs={currentPlayer?.technologies || []}
                onResearch={handleResearch}
            />

            <div className="absolute bottom-4 left-4 text-xs text-gray-500 pointer-events-none select-none">
                <p>[LMB] Rotate • [Scroll] Zoom • [Click] Select • [Audio] Synthesized</p>
            </div>

            {/* In-Game Chat */}
            {connection && matchId && username && (
                <ChatBox connection={connection} matchId={matchId} username={username} />
            )}

            {/* Sound Toggle */}
            <SoundToggle />
        </div>
    );
}
