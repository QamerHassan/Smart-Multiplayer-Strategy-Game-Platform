"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Cpu, Database, MessageSquare, Zap, Activity, Circle, Box, Flag, Target, Grid3X3, Wind, Bug, Lock, Type, Search, Link2, Hash } from 'lucide-react';

interface Match {
    id: string;
}

import { apiFetch } from '@/lib/api';
import ThemeToggle from '@/components/ThemeToggle';

export default function Lobby() {
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(false);
    const [aiRecommendation, setAiRecommendation] = useState<any>(null);

    const router = useRouter();

    useEffect(() => {
        apiFetch('/api/games/active')
            .then(data => setMatches(Array.isArray(data) ? data : []))
            .catch(err => {
                console.warn("Lobby fetch failed (quiet):", err);
                setMatches([]);
            });
        // Fetch AI Recommendations
        apiFetch('/api/games/recommendations')
            .then(data => setAiRecommendation(data))
            .catch(err => console.warn("Recommendation fetch failed (quiet):", err));

    }, []);

    const joinQueue = async () => {
        setLoading(true);
        try {
            const data = await apiFetch('/api/games/queue', { method: 'POST' });

            if (data.status === "Matched") {
                router.push(`/game/${data.matchId}`);
            } else {
                alert("Joined Queue! Waiting for opponent... (Click again to simulate 2nd player)");
                setLoading(false);
            }
        } catch (e: any) {
            alert(e.message || "Failed to join queue. Data center connection lost.");
            setLoading(false);
        }
    };

    const createCustomMatch = async () => {
        setLoading(true);
        try {
            const match = await apiFetch('/api/games/create', { method: 'POST' });
            router.push(`/game/${match.id}`);
        } catch (e: any) {
            alert(e.message || "Failed to create match.");
            setLoading(false);
        }
    };

    const practiceVsAI = async () => {
        setLoading(true);
        try {
            const data = await apiFetch('/api/games/bot', { method: 'POST' });
            router.push(`/game/${data.matchId}`);
        } catch (e: any) {
            alert(e.message || "Failed to start AI practice.");
            setLoading(false);
        }
    };


    return (
        <div className="min-h-screen p-8 flex flex-col items-center">
            <h1 className="text-5xl font-bold mb-12 text-gradient">Games Hub</h1>

            <div className="flex justify-center items-center gap-4 mb-8 w-full max-w-4xl relative">
                <div className="flex gap-4">
                    <button onClick={() => router.push('/dashboard')} className="glass-panel px-6 py-2 rounded-lg text-foreground hover:bg-white/10 transition-all">📊 Dashboard</button>
                    <button onClick={() => router.push('/leaderboard')} className="glass-panel px-6 py-2 rounded-lg text-foreground hover:bg-white/10 transition-all">🏆 Leaderboard</button>
                    <button onClick={() => router.push('/alliances')} className="glass-panel px-6 py-2 rounded-lg text-foreground hover:bg-white/10 transition-all">🛡️ Alliances</button>
                    <button onClick={() => router.push('/admin')} className="glass-panel px-6 py-2 rounded-lg text-foreground hover:bg-white/10 transition-all">⚙️ Admin</button>

                </div>
                <div className="absolute right-0 top-0">
                    <ThemeToggle />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                <div className="glass-panel p-8 flex flex-col items-center justify-center">
                    <h2 className="text-2xl mb-4 font-semibold text-accent">Combat Operations</h2>
                    <p className="text-gray-400 mb-6 text-center">Deploy to a sector.</p>

                    <button
                        onClick={() => router.push('/campaign')}
                        className="w-full mb-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black uppercase tracking-[0.2em] px-8 py-4 rounded-lg shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                        <span className="relative z-10 flex items-center gap-2">⭐ Nebula Campaign</span>
                    </button>

                    <button
                        onClick={practiceVsAI}
                        disabled={loading}
                        className="w-full mb-4 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/50 text-foreground px-8 py-3 rounded-lg transition-all flex items-center justify-center gap-2 group"
                    >
                        <span>🤖 Practice vs AI</span>
                    </button>

                    <button
                        onClick={joinQueue}
                        disabled={loading}
                        className="neon-border bg-primary/20 hover:bg-primary/40 text-foreground px-8 py-3 rounded-lg transition-all animate-glow mb-4 w-full"
                    >
                        {loading ? 'Searching...' : 'Find PvP Match'}
                    </button>
                    <button
                        onClick={createCustomMatch}
                        className="text-sm text-gray-500 hover:text-foreground transition-colors"
                    >
                        Create Custom Lobby
                    </button>
                </div>

                <div className="glass-panel p-8">
                    <h2 className="text-2xl mb-4 font-semibold text-secondary">Active Sectors</h2>
                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                        {matches.length === 0 ? (
                            <p className="text-gray-500 italic">No operations currently in progress.</p>
                        ) : (
                            matches.map(m => (
                                <div key={m.id} className="flex justify-between items-center p-4 bg-card rounded-lg border border-border hover:border-foreground/30 transition-all">
                                    <span className="text-foreground">Sector {m.id.substring(0, 8)}</span>
                                    <div className="flex gap-2">
                                        <button onClick={() => router.push(`/game/${m.id}`)} className="text-[10px] px-2 py-1 bg-green-500/20 text-green-400 rounded border border-green-500/30 hover:bg-green-500/40 transition-all">JOIN</button>
                                        <button onClick={() => router.push(`/spectate/${m.id}`)} className="text-[10px] px-2 py-1 bg-blue-500/20 text-blue-400 rounded border border-blue-500/30 hover:bg-blue-500/40 transition-all">SPECTATE</button>
                                    </div>
                                </div>

                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* AI Tactical Analysis Section */}
            {aiRecommendation && (
                <div className="mt-12 w-full max-w-4xl">
                    <div className="glass-panel p-6 border-l-4 border-l-purple-500 bg-purple-500/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-20">
                            <Cpu size={120} className="text-purple-400 rotate-12 translate-x-10 -translate-y-10" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-purple-500/20 rounded-lg">
                                    <Zap size={20} className="text-purple-400 animate-pulse" />
                                </div>
                                <h2 className="text-xl font-bold text-purple-400 uppercase tracking-tighter">AI Tactical Analysis</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-500 font-mono uppercase">Last Mission Profile</p>
                                    <p className={`text-lg font-semibold tracking-wide ${aiRecommendation.lastPlayed === "None" ? "text-gray-500 italic" : "text-white"}`}>
                                        {aiRecommendation.lastPlayed !== "None" ? aiRecommendation.lastPlayed : "NEURAL LINK STANDBY"}
                                    </p>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <div key={i} className={`h-1 w-4 rounded-full ${aiRecommendation.lastPlayed === "None" ? "bg-gray-800" : "bg-purple-500/50"}`} />
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-500 font-mono uppercase">Strategic Advisory</p>
                                    <p className="text-sm text-purple-200/80 italic font-medium leading-relaxed">
                                        {aiRecommendation.recommendation.startsWith("🤖")
                                            ? aiRecommendation.recommendation
                                            : `🤖 AI ADVISOR: ${aiRecommendation.recommendation}`}
                                    </p>

                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* Innovations Lab Section */}
            <div className="mt-12 w-full max-w-4xl">
                <div className="glass-panel p-8">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-cyan-400 uppercase tracking-widest">Core Systems</h2>
                            <p className="text-xs text-gray-500 font-mono italic">Primary Engagement Protocols</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                        <div
                            onClick={() => router.push('/chat')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-green-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-green-400 mb-1">Comm-Center</h3>
                                <p className="text-[10px] text-gray-400">Global & Team channels.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <MessageSquare size={40} className="text-green-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/tic-tac-toe')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-blue-400 mb-1">Tic-Tac-Toe</h3>
                                <p className="text-[10px] text-gray-400">Minimax AI logic.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Cpu size={40} className="text-blue-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/sliding-puzzle')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-yellow-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-yellow-400 mb-1">Sliding Puzzle</h3>
                                <p className="text-[10px] text-gray-400">Manhattan Heuristics.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Database size={40} className="text-yellow-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/rock-paper-scissors')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-red-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-red-400 mb-1">Neural Clash</h3>
                                <p className="text-[10px] text-gray-400">Rock-Paper-Scissors.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={40} className="text-red-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/memory-match')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-pink-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-pink-400 mb-1">Synaptic Link</h3>
                                <p className="text-[10px] text-gray-400">Memory Match Pattern.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={40} className="text-pink-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/snake')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-green-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-green-400 mb-1">Serpent Core</h3>
                                <p className="text-[10px] text-gray-400">Classic Snake Simulation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Circle size={40} className="text-green-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/pong')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-blue-400 mb-1">Kinetic Relay</h3>
                                <p className="text-[10px] text-gray-400">Cyberpunk Pong.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={40} className="text-blue-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/connect-four')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-amber-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-amber-400 mb-1">Gravity Grid</h3>
                                <p className="text-[10px] text-gray-400">Connect Four Alignment.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Database size={40} className="text-amber-400" />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-purple-400 uppercase tracking-widest">Innovations Lab</h2>
                            <p className="text-xs text-gray-500 font-mono italic">Experimenting with Neural Networks & Heuristics</p>
                        </div>
                        <div className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full text-[10px] text-purple-300 font-bold animate-pulse">
                            R&D ACTIVE
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div
                            onClick={() => router.push('/games/tetris')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-cyan-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-cyan-400 mb-1">Orbital Stack</h3>
                                <p className="text-[10px] text-gray-400">Classic Tetris Logic.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Box size={40} className="text-cyan-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/minesweeper')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-red-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-red-400 mb-1">Mine Sweeper</h3>
                                <p className="text-[10px] text-gray-400">Sector Defragmentation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Flag size={40} className="text-red-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/breakout')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-blue-500 mb-1">Brick Breaker</h3>
                                <p className="text-[10px] text-gray-400">Kinetic Neural Relay.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Target size={40} className="text-blue-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/2048')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-indigo-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-indigo-400 mb-1">Neural Fusion</h3>
                                <p className="text-[10px] text-gray-400">Data Node Aggregation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Grid3X3 size={40} className="text-indigo-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/flappy-bird')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-sky-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-sky-400 mb-1">Cyber Wing</h3>
                                <p className="text-[10px] text-gray-400">Drone Navigation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Wind size={40} className="text-sky-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/whack-a-mole')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-emerald-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-emerald-400 mb-1">Malware Crusher</h3>
                                <p className="text-[10px] text-gray-400">Vulnerability Purge.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Bug size={40} className="text-emerald-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/sudoku')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-violet-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-violet-400 mb-1">Data Decryption</h3>
                                <p className="text-[10px] text-gray-400">Cipher-Block Resolution.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Lock size={40} className="text-violet-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/simon-says')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-rose-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-rose-400 mb-1">Sequence Breach</h3>
                                <p className="text-[10px] text-gray-400">Neural Sync Decode.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={40} className="text-rose-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/hangman')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-fuchsia-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-fuchsia-400 mb-1">Cipher Guess</h3>
                                <p className="text-[10px] text-gray-400">Comms Interception.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Type size={40} className="text-fuchsia-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/dino-run')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-lime-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-lime-400 mb-1">System Escape</h3>
                                <p className="text-[10px] text-gray-400">Firewall Evasion.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={40} className="text-lime-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/tic-tac-toe-puzzle')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-orange-400/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-orange-400 mb-1">Logic Breach</h3>
                                <p className="text-[10px] text-gray-400">X-O Puzzle Variations.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Hash size={40} className="text-orange-400" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/word-breach')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-indigo-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-indigo-400 mb-1">Word Breach</h3>
                                <p className="text-[10px] text-gray-400">Memory Core Decoding.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Search size={40} className="text-indigo-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/pattern-match')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-emerald-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-emerald-400 mb-1">Neural Pattern</h3>
                                <p className="text-[10px] text-gray-400">Synaptic Image Alignment.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Link2 size={40} className="text-emerald-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/chess')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-yellow-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-yellow-400 mb-1">Quantum Chess</h3>
                                <p className="text-[10px] text-gray-400">Strategic AI Combat.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Target size={40} className="text-yellow-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/checkers')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-red-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-red-400 mb-1">Binary Checkers</h3>
                                <p className="text-[10px] text-gray-400">Tactical Grid Warfare.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Grid3X3 size={40} className="text-red-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/reversi')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-purple-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-purple-400 mb-1">Reversi Protocol</h3>
                                <p className="text-[10px] text-gray-400">Flip-State Dominance.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Circle size={40} className="text-purple-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/mahjong')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-teal-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-teal-400 mb-1">Tile Synthesis</h3>
                                <p className="text-[10px] text-gray-400">Pattern Recognition.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Box size={40} className="text-teal-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/solitaire')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-green-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-green-400 mb-1">Solo Protocol</h3>
                                <p className="text-[10px] text-gray-400">Card Stack Optimization.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Database size={40} className="text-green-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/blackjack')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-amber-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-amber-400 mb-1">21 Protocol</h3>
                                <p className="text-[10px] text-gray-400">Probability Calculation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Hash size={40} className="text-amber-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/poker')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-blue-400 mb-1">Neural Poker</h3>
                                <p className="text-[10px] text-gray-400">Bluff Detection AI.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={40} className="text-blue-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/match-three')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-pink-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-pink-400 mb-1">Gem Cascade</h3>
                                <p className="text-[10px] text-gray-400">Chain Reaction Logic.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={40} className="text-pink-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/bubble-shooter')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-cyan-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-cyan-400 mb-1">Plasma Burst</h3>
                                <p className="text-[10px] text-gray-400">Trajectory Calculation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Circle size={40} className="text-cyan-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/tower-defense')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-orange-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-orange-400 mb-1">Firewall Defense</h3>
                                <p className="text-[10px] text-gray-400">Strategic Positioning.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Target size={40} className="text-orange-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/platformer')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-lime-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-lime-400 mb-1">Gravity Jump</h3>
                                <p className="text-[10px] text-gray-400">Physics Simulation.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Wind size={40} className="text-lime-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/maze-runner')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-indigo-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-indigo-400 mb-1">Labyrinth Escape</h3>
                                <p className="text-[10px] text-gray-400">Pathfinding Algorithm.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Search size={40} className="text-indigo-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/crossword')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-violet-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-violet-400 mb-1">Word Matrix</h3>
                                <p className="text-[10px] text-gray-400">Lexical Database.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Type size={40} className="text-violet-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/trivia')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-rose-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-rose-400 mb-1">Knowledge Base</h3>
                                <p className="text-[10px] text-gray-400">AI Fact Retrieval.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Database size={40} className="text-rose-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/typing-test')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-sky-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-sky-400 mb-1">Input Velocity</h3>
                                <p className="text-[10px] text-gray-400">WPM Optimization.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Type size={40} className="text-sky-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/color-match')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-fuchsia-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-fuchsia-400 mb-1">Spectrum Sync</h3>
                                <p className="text-[10px] text-gray-400">Visual Processing.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={40} className="text-fuchsia-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/reflex-test')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-red-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-red-400 mb-1">Reflex Matrix</h3>
                                <p className="text-[10px] text-gray-400">Response Time Test.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={40} className="text-red-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/number-puzzle')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-emerald-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-emerald-400 mb-1">Digit Cipher</h3>
                                <p className="text-[10px] text-gray-400">Numeric Sequencing.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Hash size={40} className="text-emerald-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/spot-difference')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-yellow-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-yellow-400 mb-1">Anomaly Detect</h3>
                                <p className="text-[10px] text-gray-400">Visual Comparison.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Search size={40} className="text-yellow-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/jigsaw')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-700/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-blue-400 mb-1">Fragment Assembly</h3>
                                <p className="text-[10px] text-gray-400">Spatial Reconstruction.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Box size={40} className="text-blue-700" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/dots-boxes')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-purple-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-purple-400 mb-1">Territory Grid</h3>
                                <p className="text-[10px] text-gray-400">Area Control Logic.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Grid3X3 size={40} className="text-purple-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/battleship')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-cyan-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-cyan-400 mb-1">Fleet Warfare</h3>
                                <p className="text-[10px] text-gray-400">Coordinate Targeting.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Target size={40} className="text-cyan-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/go')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-slate-500/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-slate-300 mb-1">Ancient Go</h3>
                                <p className="text-[10px] text-gray-400">Territory Mastery.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Circle size={40} className="text-slate-500" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/nonogram')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-teal-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-teal-400 mb-1">Pixel Decode</h3>
                                <p className="text-[10px] text-gray-400">Logic Grid Painting.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Grid3X3 size={40} className="text-teal-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/kakuro')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-orange-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-orange-400 mb-1">Sum Cipher</h3>
                                <p className="text-[10px] text-gray-400">Math Grid Puzzle.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Hash size={40} className="text-orange-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/picross')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-pink-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-pink-400 mb-1">Binary Canvas</h3>
                                <p className="text-[10px] text-gray-400">Number Art Logic.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Box size={40} className="text-pink-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/lights-out')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-amber-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-amber-400 mb-1">Circuit Breaker</h3>
                                <p className="text-[10px] text-gray-400">Toggle State Puzzle.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={40} className="text-amber-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/sokoban')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-lime-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-lime-400 mb-1">Cargo Protocol</h3>
                                <p className="text-[10px] text-gray-400">Box Pushing Logic.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Box size={40} className="text-lime-600" />
                            </div>
                        </div>

                        <div
                            onClick={() => router.push('/games/fifteen-puzzle')}
                            className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-indigo-600/50 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h3 className="text-sm font-bold text-indigo-400 mb-1">15-Tile Shift</h3>
                                <p className="text-[10px] text-gray-400">Sequential Ordering.</p>
                            </div>
                            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Grid3X3 size={40} className="text-indigo-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

