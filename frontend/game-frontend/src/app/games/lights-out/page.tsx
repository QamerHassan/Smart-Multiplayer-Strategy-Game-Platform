"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, ZapOff } from 'lucide-react';

const GRID_SIZE = 5;

export default function LightsOut() {
    const router = useRouter();
    const [grid, setGrid] = useState<boolean[][]>([]);
    const [moves, setMoves] = useState(0);
    const [won, setWon] = useState(false);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Start all off, then simulate random clicks to ensure solvability
        const g = Array(GRID_SIZE).fill(false).map(() => Array(GRID_SIZE).fill(false));

        // Random moves
        for (let i = 0; i < 30; i++) {
            const r = Math.floor(Math.random() * GRID_SIZE);
            const c = Math.floor(Math.random() * GRID_SIZE);
            toggleGrid(g, r, c);
        }

        setGrid(g);
        setMoves(0);
        setWon(false);
    };

    const toggleGrid = (g: boolean[][], r: number, c: number) => {
        const flip = (ri: number, ci: number) => {
            if (ri >= 0 && ri < GRID_SIZE && ci >= 0 && ci < GRID_SIZE) {
                g[ri][ci] = !g[ri][ci];
            }
        };

        flip(r, c);
        flip(r - 1, c);
        flip(r + 1, c);
        flip(r, c - 1);
        flip(r, c + 1);
    };

    const handleClick = (r: number, c: number) => {
        if (won) return;

        const newGrid = grid.map(row => [...row]);
        toggleGrid(newGrid, r, c);
        setGrid(newGrid);
        setMoves(m => m + 1);

        // Check Win (All False)
        if (newGrid.every(row => row.every(cell => !cell))) {
            setWon(true);
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-black relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-bold font-mono text-green-500 mb-8 flex items-center gap-2"><ZapOff /> CIRCUIT BREAKER</h1>
            <p className="text-gray-500 mb-8 uppercase tracking-widest text-sm">Target: Deactivate all nodes (Turn Off Lights)</p>

            <div className="bg-gray-900 border-4 border-gray-800 p-2 rounded-lg shadow-[0_0_50px_rgba(34,197,94,0.1)]">
                <div className="grid grid-cols-5 gap-2">
                    {grid.map((row, r) => row.map((on, c) => (
                        <div
                            key={`${r}-${c}`}
                            onClick={() => handleClick(r, c)}
                            className={`
                                w-16 h-16 rounded cursor-pointer transition-all duration-300 relative
                                ${on ? 'bg-green-500 shadow-[0_0_20px_#22c55e] border-2 border-white' : 'bg-gray-800 border-2 border-gray-700 shadow-inner'}
                            `}
                        >
                            {on && <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>}
                        </div>
                    )))}
                </div>
            </div>

            <div className="mt-8 text-green-500 font-mono text-xl">Moves: {moves}</div>

            {won && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50 animate-in fade-in">
                    <div className="text-6xl text-green-400 font-black mb-2">SYSTEM OFFLINE</div>
                    <div className="text-xl text-gray-400 mb-8">Sequence Complete in {moves} moves</div>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-110 transition-transform">
                        <RefreshCw /> Next Sequence
                    </button>
                </div>
            )}
        </div>
    );
}
