"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Sigma } from 'lucide-react';

// Simplified Kakuro / Sum Cross
// 3x3 Grid where rows/cols sum to specific numbers

export default function Kakuro() {
    const router = useRouter();
    const [grid, setGrid] = useState<(number | '')[][]>([]);
    const [targets, setTargets] = useState<{ row: number[], col: number[] }>({ row: [], col: [] });
    const [gameState, setGameState] = useState<'playing' | 'won'>('playing');

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Generate solution
        const sol = [
            [r(9), r(9), r(9)],
            [r(9), r(9), r(9)],
            [r(9), r(9), r(9)]
        ];

        // Calculate targets
        const rowSums = sol.map(row => row.reduce((a, b) => a + b, 0));
        const colSums = [0, 0, 0].map((_, c) => sol[0][c] + sol[1][c] + sol[2][c]);

        setTargets({ row: rowSums, col: colSums });
        setGrid([['', '', ''], ['', '', ''], ['', '', '']]);
        setGameState('playing');
    };

    const r = (max: number) => Math.floor(Math.random() * max) + 1;

    const handleChange = (r: number, c: number, val: string) => {
        if (!/^[1-9]?$/.test(val)) return;
        const newGrid = [...grid.map(row => [...row])];
        newGrid[r][c] = val === '' ? '' : parseInt(val);
        setGrid(newGrid);

        // Check Match
        if (checkWin(newGrid)) {
            setGameState('won');
        }
    };

    const checkWin = (g: (number | '')[][]) => {
        if (g.some(row => row.some(c => c === ''))) return false;

        const gNum = g as number[][];
        const rowMatch = gNum.every((row, i) => row.reduce((a, b) => a + b, 0) === targets.row[i]);
        const colMatch = [0, 0, 0].every((_, i) => (gNum[0][i] + gNum[1][i] + gNum[2][i]) === targets.col[i]);

        return rowMatch && colMatch;
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-zinc-950 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-zinc-950 to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-mono text-blue-400 mb-12 flex items-center gap-2"><Sigma /> SUM CIPHER</h1>

            <div className="relative bg-zinc-900 p-12 rounded-3xl shadow-2xl border border-white/5">
                {/* Col Hints */}
                <div className="flex ml-[60px] mb-4 gap-4">
                    {targets.col.map((target, i) => (
                        <div key={i} className="w-16 text-center font-bold text-2xl text-blue-400 font-mono">{target}</div>
                    ))}
                </div>

                <div className="flex items-start gap-4">
                    {/* Row Hints */}
                    <div className="flex flex-col gap-4 mt-2">
                        {targets.row.map((target, i) => (
                            <div key={i} className="h-16 flex items-center justify-end font-bold text-2xl text-blue-400 font-mono">{target}</div>
                        ))}
                    </div>

                    {/* Grid */}
                    <div className="grid grid-cols-3 gap-4">
                        {grid.map((row, r) => row.map((cell, c) => (
                            <input
                                key={`${r}-${c}`}
                                value={cell}
                                onChange={(e) => handleChange(r, c, e.target.value)}
                                className="w-16 h-16 bg-zinc-800 border-2 border-zinc-700 rounded-lg text-center text-3xl font-bold text-white focus:border-blue-500 focus:outline-none"
                                maxLength={1}
                            />
                        )))}
                    </div>
                </div>
            </div>

            {gameState === 'won' && (
                <div className="mt-12 text-center animate-in fade-in slide-in-from-bottom-4">
                    <div className="text-2xl text-green-400 font-bold mb-4">ACCESS GRANTED</div>
                    <button onClick={initGame} className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto">
                        <RefreshCw /> Next Puzzle
                    </button>
                </div>
            )}
        </div>
    );
}
