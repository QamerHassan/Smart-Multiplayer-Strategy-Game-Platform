"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Grid } from 'lucide-react';

const GRID_SIZE = 6;

// Binary Canvas / Picross
// Similar to Nonogram but let's make it a symmetric mirroring puzzle for variety

export default function Picross() {
    const router = useRouter();
    const [grid, setGrid] = useState<boolean[][]>([]);
    const [target, setTarget] = useState<boolean[][]>([]);
    const [gameState, setGameState] = useState<'playing' | 'won'>('playing');

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Generate symmetric target
        const t = Array(GRID_SIZE).fill(false).map(() => Array(GRID_SIZE).fill(false));
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c <= GRID_SIZE / 2; c++) {
                if (Math.random() > 0.5) {
                    t[r][c] = true;
                    t[r][GRID_SIZE - 1 - c] = true; // Mirror horizontal
                }
            }
        }

        setTarget(t);
        setGrid(Array(GRID_SIZE).fill(false).map(() => Array(GRID_SIZE).fill(false)));
        setGameState('playing');
    };

    const toggle = (r: number, c: number) => {
        if (gameState !== 'playing') return;
        const newGrid = [...grid.map(row => [...row])];
        newGrid[r][c] = !newGrid[r][c];
        setGrid(newGrid);

        // Instant check
        if (JSON.stringify(newGrid) === JSON.stringify(target)) {
            setGameState('won');
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-gray-900 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500 mb-8 flex items-center gap-2">BINARY CANVAS</h1>

            <div className="flex gap-12 items-center">
                {/* Target (Preview) */}
                <div className="flex flex-col items-center">
                    <div className="text-gray-400 mb-2 uppercase text-xs tracking-widest">Target Protocol</div>
                    <div className="grid grid-cols-6 gap-0.5 bg-gray-800 p-1 border border-gray-700">
                        {target.map((row, r) => row.map((cell, c) => (
                            <div key={`${r}-${c}`} className={`w-6 h-6 ${cell ? 'bg-pink-500' : 'bg-gray-900'}`}></div>
                        )))}
                    </div>
                </div>

                {/* Player Grid */}
                <div className="flex flex-col items-center">
                    <div className="text-gray-400 mb-2 uppercase text-xs tracking-widest">Your Canvas</div>
                    <div className="grid grid-cols-6 gap-1 bg-gray-800 p-2 border-2 border-violet-500/30 rounded-lg">
                        {grid.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => toggle(r, c)}
                                className={`
                                    w-12 h-12 cursor-pointer transition-all duration-200
                                    ${cell ? 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.6)]' : 'bg-gray-700 hover:bg-gray-600'}
                                `}
                            ></div>
                        )))}
                    </div>
                </div>
            </div>

            {gameState === 'won' && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-md z-20">
                    <h2 className="text-6xl font-black text-white mb-6">MATCH CONFIRMED</h2>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform flex items-center gap-2">
                        <RefreshCw /> Next Pattern
                    </button>
                </div>
            )}
        </div>
    );
}
