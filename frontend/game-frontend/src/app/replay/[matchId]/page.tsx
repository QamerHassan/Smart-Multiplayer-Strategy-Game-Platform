"use client";

import { useEffect, useState, use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Pause, FastForward, Rewind, Info, ArrowLeft, Activity, Star, Zap, Cpu } from 'lucide-react';
import GalaxyBoard from '@/components/GalaxyBoard';
import { apiFetch } from '@/lib/api';

interface Snapshot {
    tick: number;
    stateJson: string;
}

interface AnalysisHighlight {
    summary: string;
    highlights: string[];
    tactical_rating: string;
}

export default function ReplayPage({ params }: { params: Promise<{ matchId: string }> }) {
    const { matchId } = use(params);
    const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [analysis, setAnalysis] = useState<AnalysisHighlight | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAnalysis, setShowAnalysis] = useState(false);

    const playbackTimer = useRef<NodeJS.Timeout | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [snapData, analysisData] = await Promise.all([
                    apiFetch(`/api/games/matches/${matchId}/snapshots`),
                    apiFetch(`/api/games/matches/${matchId}/replay-analysis`)
                ]);
                setSnapshots(snapData);
                setAnalysis(analysisData);
            } catch (err) {
                console.error("Failed to load replay data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [matchId]);

    useEffect(() => {
        if (isPlaying && currentIndex < snapshots.length - 1) {
            playbackTimer.current = setInterval(() => {
                setCurrentIndex(prev => {
                    if (prev >= snapshots.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000 / playbackSpeed);
        } else {
            if (playbackTimer.current) clearInterval(playbackTimer.current);
        }
        return () => {
            if (playbackTimer.current) clearInterval(playbackTimer.current);
        };
    }, [isPlaying, snapshots.length, playbackSpeed]);

    if (loading) return (
        <div className="h-screen bg-[#050510] flex flex-col items-center justify-center font-black text-blue-500 tracking-[0.3em] uppercase animate-pulse">
            <Cpu className="mb-4 animate-spin" size={48} />
            Retrieving Tactical Telemetry...
        </div>
    );

    if (snapshots.length === 0) return (
        <div className="h-screen bg-[#050510] flex flex-col items-center justify-center font-black text-red-500 tracking-[0.3em] uppercase">
            Match Telemetry Corrupted or Missing.
            <button onClick={() => router.back()} className="mt-8 text-[10px] text-blue-400 underline">Abort Mission</button>
        </div>
    );

    const currentSnapshot = snapshots[currentIndex];
    const gameState = JSON.parse(currentSnapshot.stateJson);

    return (
        <div className="h-screen w-screen overflow-hidden bg-black relative font-sans">
            {/* 3D Map */}
            <GalaxyBoard
                gameState={gameState}
                playerId={null}
                onMove={() => { }}
            />

            {/* Top Overlay */}
            <div className="absolute top-0 inset-x-0 p-8 flex justify-between items-start pointer-events-none">
                <button
                    onClick={() => router.back()}
                    className="pointer-events-auto flex items-center gap-3 text-white/40 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest bg-black/40 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl"
                >
                    <ArrowLeft size={14} /> Abort Replay
                </button>

                <div className="flex flex-col items-center gap-2">
                    <div className="bg-purple-600 px-6 py-2 rounded-full text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-purple-500/20">
                        <Activity size={14} /> TACTICAL REPLAY TERMINAL
                    </div>
                    <div className="bg-black/40 backdrop-blur text-white/60 px-4 py-1 rounded-lg text-[9px] font-mono border border-white/5 uppercase tracking-widest">
                        Match ID: {matchId.substring(0, 8)} // Telemetry Cycle: {gameState.tick}
                    </div>
                </div>

                <div className="pointer-events-auto">
                    <button
                        onClick={() => setShowAnalysis(!showAnalysis)}
                        className={`flex items-center gap-3 font-black text-[10px] uppercase tracking-widest px-6 py-3 rounded-2xl transition-all border ${showAnalysis ? 'bg-purple-600 border-purple-400 text-white' : 'bg-black/40 border-white/10 text-white/40 hover:text-white'}`}
                    >
                        <Zap size={14} /> AI Tactical Summary
                    </button>
                </div>
            </div>

            {/* AI Highlights Panel */}
            {showAnalysis && analysis && (
                <div className="absolute top-24 right-8 w-80 bg-black/80 backdrop-blur-2xl border border-purple-500/30 rounded-[2.5rem] p-8 pointer-events-auto animate-in fade-in slide-in-from-right-4 duration-300 z-50 shadow-2xl shadow-purple-900/20">
                    <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Star size={14} /> Intelligence Debrief
                    </h3>
                    <div className="space-y-6">
                        <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl text-[11px] text-gray-300 leading-relaxed font-medium italic">
                            "{analysis.summary}"
                        </div>
                        <div className="space-y-3">
                            {analysis.highlights.map((h, i) => (
                                <div key={i} className="flex gap-3 items-center text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                                    {h}
                                </div>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-500">
                            Rating: <span className="text-purple-400 text-lg">{analysis.tactical_rating}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Bottom Playback Controls */}
            <div className="absolute bottom-12 inset-x-0 px-12 flex flex-col items-center gap-6 pointer-events-none">
                {/* Timeline Slider */}
                <div className="w-full max-w-4xl bg-black/60 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] flex flex-col gap-4 pointer-events-auto">
                    <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                        <span>Cycle 000</span>
                        <span>Sector Reconstruction Progression</span>
                        <span>Cycle {snapshots[snapshots.length - 1].tick.toString().padStart(3, '0')}</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max={snapshots.length - 1}
                        value={currentIndex}
                        onChange={(e) => {
                            setCurrentIndex(parseInt(e.target.value));
                            setIsPlaying(false);
                        }}
                        className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400 transition-all shadow-[0_0_10px_rgba(168,85,247,0.3)]"
                    />
                </div>

                {/* Buttons Row */}
                <div className="flex items-center gap-6 pointer-events-auto">
                    <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-2 rounded-3xl flex items-center gap-1">
                        <button
                            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 5))}
                            className="p-4 hover:bg-white/10 rounded-2xl text-white/60 hover:text-white transition-all"
                        >
                            <Rewind size={20} />
                        </button>
                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="p-5 bg-purple-600 rounded-[1.5rem] text-white hover:scale-105 active:scale-95 transition-all shadow-xl shadow-purple-600/30"
                        >
                            {isPlaying ? <Pause size={28} /> : <Play size={28} className="translate-x-0.5" />}
                        </button>
                        <button
                            onClick={() => setCurrentIndex(Math.min(snapshots.length - 1, currentIndex + 5))}
                            className="p-4 hover:bg-white/10 rounded-2xl text-white/60 hover:text-white transition-all"
                        >
                            <FastForward size={20} />
                        </button>
                    </div>

                    <div className="bg-black/60 backdrop-blur-xl border border-white/10 px-6 py-2 rounded-3xl flex items-center gap-4">
                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Speed Control</span>
                        {[1, 2, 4].map(speed => (
                            <button
                                key={speed}
                                onClick={() => setPlaybackSpeed(speed)}
                                className={`text-xs font-black w-8 h-8 rounded-lg flex items-center justify-center transition-all ${playbackSpeed === speed ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'text-gray-500 hover:text-white'}`}
                            >
                                {speed}x
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
