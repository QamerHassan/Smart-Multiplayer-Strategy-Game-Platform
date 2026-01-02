"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Star } from 'lucide-react';

const GRID_SIZE = 8;
const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ec4899']; // Red, Blue, Green, Yellow, Purple, Pink

export default function GemCascade() {
    const router = useRouter();
    const [grid, setGrid] = useState<string[][]>([]);
    const [selected, setSelected] = useState<{ r: number, c: number } | null>(null);
    const [score, setScore] = useState(0);
    const [moves, setMoves] = useState(20);
    const [gameState, setGameState] = useState<'playing' | 'gameover'>('playing');

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        const newGrid = [];
        for (let r = 0; r < GRID_SIZE; r++) {
            const row = [];
            for (let c = 0; c < GRID_SIZE; c++) {
                row.push(COLORS[Math.floor(Math.random() * COLORS.length)]);
            }
            newGrid.push(row);
        }
        setGrid(newGrid); // Note: Should check for initial matches in a real prod version
        setScore(0);
        setMoves(20);
        setGameState('playing');
    };

    const handleTileClick = (r: number, c: number) => {
        if (gameState !== 'playing') return;

        if (!selected) {
            setSelected({ r, c });
        } else {
            // Must be neighbor
            const dr = Math.abs(selected.r - r);
            const dc = Math.abs(selected.c - c);

            if (dr + dc === 1) {
                swapAndCheck(selected, { r, c });
            }
            setSelected(null);
        }
    };

    const swapAndCheck = async (pos1: { r: number, c: number }, pos2: { r: number, c: number }) => {
        // Optimistic update
        const newGrid = [...grid.map(row => [...row])];
        const temp = newGrid[pos1.r][pos1.c];
        newGrid[pos1.r][pos1.c] = newGrid[pos2.r][pos2.c];
        newGrid[pos2.r][pos2.c] = temp;
        setGrid(newGrid);

        // Check Matches
        const matches = findMatches(newGrid);

        if (matches.length > 0) {
            setMoves(m => m - 1);
            await processMatches(newGrid, matches);
        } else {
            // Invalid move - swap back
            setTimeout(() => {
                const revertGrid = [...newGrid.map(row => [...row])];
                const t = revertGrid[pos1.r][pos1.c];
                revertGrid[pos1.r][pos1.c] = revertGrid[pos2.r][pos2.c];
                revertGrid[pos2.r][pos2.c] = t;
                setGrid(revertGrid);
            }, 300);
        }
    };

    const findMatches = (g: string[][]) => {
        const matched = new Set<string>();

        // Horizontal
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE - 2; c++) {
                if (g[r][c] === g[r][c + 1] && g[r][c] === g[r][c + 2]) {
                    matched.add(`${r},${c}`);
                    matched.add(`${r},${c + 1}`);
                    matched.add(`${r},${c + 2}`);
                }
            }
        }

        // Vertical
        for (let r = 0; r < GRID_SIZE - 2; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (g[r][c] === g[r + 1][c] && g[r][c] === g[r + 2][c]) {
                    matched.add(`${r},${c}`);
                    matched.add(`${r + 1},${c}`);
                    matched.add(`${r + 2},${c}`);
                }
            }
        }
        return Array.from(matched).map(s => {
            const [r, c] = s.split(',').map(Number);
            return { r, c };
        });
    };

    const processMatches = async (currentGrid: string[][], matches: { r: number, c: number }[]) => {
        setScore(s => s + matches.length * 100);

        // Clear matches
        let g = [...currentGrid.map(row => [...row])];
        matches.forEach(({ r, c }) => {
            g[r][c] = ''; // Empty
        });
        setGrid(g);

        await new Promise(r => setTimeout(r, 300));

        // Drop
        g = dropGems(g);
        setGrid(g);

        // Check cascade
        await new Promise(r => setTimeout(r, 300));
        const cascadeMatches = findMatches(g);
        if (cascadeMatches.length > 0) {
            await processMatches(g, cascadeMatches);
        } else if (moves <= 1) { // 1 because we just decremented
            setGameState('gameover');
        }
    };

    const dropGems = (g: string[][]) => {
        const newG = [...g.map(row => [...row])];

        for (let c = 0; c < GRID_SIZE; c++) {
            let emptySlots = 0;
            for (let r = GRID_SIZE - 1; r >= 0; r--) {
                if (newG[r][c] === '') {
                    emptySlots++;
                } else if (emptySlots > 0) {
                    newG[r + emptySlots][c] = newG[r][c];
                    newG[r][c] = '';
                }
            }
            // Fill top
            for (let r = 0; r < emptySlots; r++) {
                newG[r][c] = COLORS[Math.floor(Math.random() * COLORS.length)];
            }
        }
        return newG;
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-gray-950 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/40 via-gray-950 to-gray-950"></div>

            <div className="relative z-10 flex gap-12">
                <div className="bg-gray-900/80 p-6 rounded-xl border border-white/10 shadow-2xl">
                    <div className="flex justify-between mb-6 text-white px-2">
                        <div className="text-center">
                            <div className="text-xs uppercase text-gray-400">Score</div>
                            <div className="text-2xl font-bold font-mono text-yellow-400">{score}</div>
                        </div>
                        <div className="text-center">
                            <div className="text-xs uppercase text-gray-400">Moves</div>
                            <div className={`text-2xl font-bold font-mono ${moves < 5 ? 'text-red-500 animate-pulse' : 'text-blue-400'}`}>{moves}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-8 gap-1 bg-gray-800 p-2 rounded-lg">
                        {grid.map((row, r) => row.map((color, c) => (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => handleTileClick(r, c)}
                                className={`
                                    w-10 h-10 md:w-12 md:h-12 rounded-full cursor-pointer transition-all duration-200
                                    flex items-center justify-center shadow-lg
                                    ${color === '' ? 'opacity-0' : 'opacity-100'}
                                    ${selected?.r === r && selected?.c === c ? 'ring-4 ring-white scale-110 z-10' : 'hover:scale-105'}
                                `}
                                style={{ backgroundColor: color }}
                            >
                                <div className="w-1/3 h-1/3 bg-white/30 rounded-full -mt-2 -ml-2 blur-[1px]"></div>
                            </div>
                        )))}
                    </div>
                </div>
            </div>

            {gameState === 'gameover' && (
                <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center">
                    <h1 className="text-4xl text-white font-bold mb-4">Out of Moves!</h1>
                    <p className="text-2xl text-yellow-400 mb-8">Score: {score}</p>
                    <div className="flex gap-4">
                        <button onClick={initGame} className="bg-primary px-6 py-2 rounded-lg text-white font-bold flex items-center gap-2">
                            <RefreshCw /> Retry
                        </button>
                        <button onClick={() => router.back()} className="bg-gray-700 px-6 py-2 rounded-lg text-white font-bold">
                            Exit
                        </button>
                    </div>
                </div>
            )}

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-gray-400 hover:text-white z-50">
                <ArrowLeft />
            </button>
        </div>
    );
}
