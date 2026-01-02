"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Share2, RotateCcw, Home, Zap, ShieldAlert, Cpu, Database, Activity, Box, Flag, Target, Grid3X3, Wind, Bug, Lock, Type } from 'lucide-react';
import { apiFetch } from '@/lib/api';


const ICONS = [Cpu, Database, Activity, Box, Flag, Target, Grid3X3, Wind, Bug, Lock, Type];
const GRID_SIZE = 6; // 6x6 grid

interface Tile {
    id: number;
    iconIndex: number;
    removed: boolean;
}

export default function NeuralPatternMatch() {
    const router = useRouter();
    const [tiles, setTiles] = useState<Tile[]>([]);
    const [selected, setSelected] = useState<number | null>(null);
    const [time, setTime] = useState(60);
    const [score, setScore] = useState(0);
    const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

    useEffect(() => {
        initializeGrid();
    }, []);

    useEffect(() => {
        if (status === 'playing' && time > 0) {
            const timer = setInterval(() => setTime(t => t - 1), 1000);
            return () => clearInterval(timer);
        } else if (time === 0 && status === 'playing') {
            setStatus('lost');
            reportResult(false);
        }
    }, [time, status]);

    const initializeGrid = () => {
        const totalTiles = GRID_SIZE * GRID_SIZE;
        const iconPairs = (totalTiles) / 2;
        let pool: number[] = [];
        for (let i = 0; i < iconPairs; i++) {
            pool.push(i % ICONS.length);
            pool.push(i % ICONS.length);
        }

        // Shuffle
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        const newTiles = pool.map((iconIndex, i) => ({
            id: i,
            iconIndex,
            removed: false
        }));
        setTiles(newTiles);
        setScore(0);
        setTime(60);
        setStatus('playing');
        setSelected(null);
    };

    const handleTileClick = (index: number) => {
        if (status !== 'playing' || tiles[index].removed) return;

        if (selected === null) {
            setSelected(index);
        } else if (selected === index) {
            setSelected(null);
        } else {
            if (tiles[selected].iconIndex === tiles[index].iconIndex) {
                // Match!
                const newTiles = [...tiles];
                newTiles[selected].removed = true;
                newTiles[index].removed = true;
                setTiles(newTiles);
                setScore(s => s + 10);
                setSelected(null);

                if (newTiles.every(t => t.removed)) {
                    setStatus('won');
                    reportResult(true);
                }
            } else {
                setSelected(index);
            }
        }
    };

    const reportResult = async (isVictory: boolean) => {
        try {
            await apiFetch('/api/games/report-result', {
                method: 'POST',
                body: JSON.stringify({
                    gameType: 'NeuralPatternMatch',
                    isVictory
                })
            });
        } catch (error) {
            console.warn('Failed to report result (quiet):', error);

        }
    };


    return (
        <div className="min-h-screen bg-[#0a0a0c] text-white p-8 font-mono relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,18,20,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(18,18,20,0.8)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

            <div className="max-w-2xl mx-auto relative z-10">
                <div className="flex justify-between items-center mb-8">
                    <button onClick={() => router.push('/lobby')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                        <Home className="text-cyan-400" />
                    </button>
                    <div className="text-center">
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                            NEURAL PATTERN LINK
                        </h1>
                        <div className="text-[10px] text-emerald-500/50 uppercase tracking-[0.3em]">Synaptic Alignment Protocol</div>
                    </div>
                    <div className="w-10" />
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                        <div className="text-[10px] text-gray-400 uppercase mb-1">Time Remaining</div>
                        <div className={`text-xl font-bold ${time < 10 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`}>
                            {time}s
                        </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                        <div className="text-[10px] text-gray-400 uppercase mb-1">Neural Score</div>
                        <div className="text-xl font-bold text-emerald-400">{score}</div>
                    </div>
                    <button
                        onClick={initializeGrid}
                        className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-center hover:bg-white/10 transition-colors"
                    >
                        <RotateCcw className="text-gray-400" size={20} />
                    </button>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden">
                    <div className="grid grid-cols-6 gap-2">
                        {tiles.map((tile, i) => {
                            const Icon = ICONS[tile.iconIndex];
                            return (
                                <button
                                    key={tile.id}
                                    onClick={() => handleTileClick(i)}
                                    disabled={tile.removed}
                                    className={`aspect-square rounded-lg flex items-center justify-center transition-all duration-300
                                        ${tile.removed ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'}
                                        ${selected === i ? 'bg-cyan-500/20 border-2 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]' : 'bg-white/5 border border-white/10 hover:border-white/30'}
                                    `}
                                >
                                    <Icon className={selected === i ? 'text-cyan-400' : 'text-gray-400'} size={24} />
                                </button>
                            );
                        })}
                    </div>

                    {status !== 'playing' && (
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8 text-center">
                            <div>
                                {status === 'won' ? (
                                    <>
                                        <Zap className="text-emerald-400 mx-auto mb-4" size={48} />
                                        <h2 className="text-3xl font-bold text-emerald-400 mb-2">NEURAL SYNC COMPLETE</h2>
                                        <p className="text-gray-400 mb-6">All data nodes have been successfully aligned.</p>
                                    </>
                                ) : (
                                    <>
                                        <ShieldAlert className="text-rose-400 mx-auto mb-4" size={48} />
                                        <h2 className="text-3xl font-bold text-rose-400 mb-2">SEQUENCE TIMEOUT</h2>
                                        <p className="text-gray-400 mb-6">Neural link failed to stabilize in time.</p>
                                    </>
                                )}
                                <button
                                    onClick={initializeGrid}
                                    className="px-8 py-3 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all font-bold tracking-widest uppercase text-xs"
                                >
                                    Restart Protocol
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-8 flex items-center gap-4 text-[10px] text-gray-500 uppercase tracking-widest justify-center">
                    <Share2 size={12} /> Link identical nodes to clear the neural path.
                </div>
            </div>
        </div>
    );
}
