"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Lock } from 'lucide-react';

const INITIAL = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

const SOLUTION = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9]
];

export default function Sudoku() {
    const router = useRouter();
    const [grid, setGrid] = useState<number[][]>(INITIAL);
    const [selected, setSelected] = useState<[number, number] | null>(null);
    const [won, setWon] = useState(false);

    const handleCellClick = (r: number, c: number) => {
        if (INITIAL[r][c] !== 0) return; // Locked
        setSelected([r, c]);
    };

    const handleNum = (n: number) => {
        if (!selected || won) return;
        const [r, c] = selected;
        const newGrid = grid.map(row => [...row]);
        newGrid[r][c] = n;
        setGrid(newGrid);
        checkWin(newGrid);
    };

    const checkWin = (g: number[][]) => {
        const isWin = JSON.stringify(g) === JSON.stringify(SOLUTION);
        if (isWin) setWon(true);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-violet-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-violet-400 mb-8 flex items-center gap-2"><Lock /> DATA DECRYPTION</h1>

            <div className="bg-white p-1 rounded-lg shadow-2xl">
                {grid.map((row, r) => (
                    <div key={r} className="flex">
                        {row.map((val, c) => {
                            const isInitial = INITIAL[r][c] !== 0;
                            const isSelected = selected && selected[0] === r && selected[1] === c;
                            const borderR = (c + 1) % 3 === 0 && c !== 8 ? 'border-r-4 border-black' : 'border-r border-gray-300';
                            const borderB = (r + 1) % 3 === 0 && r !== 8 ? 'border-b-4 border-black' : 'border-b border-gray-300';

                            return (
                                <div
                                    key={c}
                                    onClick={() => handleCellClick(r, c)}
                                    className={`
                                        w-10 h-10 md:w-12 md:h-12 flex items-center justify-center text-xl font-bold cursor-pointer
                                        ${borderR} ${borderB}
                                        ${isInitial ? 'bg-gray-200 text-black' : 'bg-white text-blue-600'}
                                        ${isSelected ? 'bg-violet-200' : ''}
                                    `}
                                >
                                    {val !== 0 && val}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

            <div className="mt-8 grid grid-cols-5 md:grid-cols-9 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                    <button
                        key={n}
                        onClick={() => handleNum(n)}
                        className="w-12 h-12 bg-violet-600 text-white rounded font-bold text-xl hover:bg-violet-500"
                    >
                        {n}
                    </button>
                ))}
            </div>

            <button
                onClick={() => handleNum(0)}
                className="mt-4 w-full max-w-xs bg-red-500/20 text-red-300 py-2 rounded font-bold hover:bg-red-500/40"
            >
                CLEAR CELL
            </button>

            {won && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-[100]">
                    <h2 className="text-5xl font-black text-violet-400 mb-4">DECRYPTION COMPLETE</h2>
                    <button onClick={() => { setGrid(INITIAL); setWon(false); }} className="bg-white text-black px-8 py-3 rounded-full font-bold">
                        <RefreshCw className="inline mr-2" /> NEW CYPHER
                    </button>
                </div>
            )}
        </div>
    );
}
