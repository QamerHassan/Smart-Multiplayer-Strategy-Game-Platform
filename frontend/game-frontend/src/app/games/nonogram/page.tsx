"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Grid3X3 } from 'lucide-react';

const GRID_SIZE = 5;

export default function Nonogram() {
    const router = useRouter();
    const [solution, setSolution] = useState<boolean[][]>([]);
    const [grid, setGrid] = useState<(boolean | null)[][]>([]);
    const [rowHints, setRowHints] = useState<number[][]>([]);
    const [colHints, setColHints] = useState<number[][]>([]);
    const [gameState, setGameState] = useState<'playing' | 'won'>('playing');

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Generate random solution
        const sol = Array(GRID_SIZE).fill(false).map(() => Array(GRID_SIZE).fill(false).map(() => Math.random() > 0.4));
        setSolution(sol);

        // Calculate Hints
        const rHints = sol.map(row => {
            const h = [];
            let count = 0;
            for (let val of row) {
                if (val) count++;
                else if (count > 0) { h.push(count); count = 0; }
            }
            if (count > 0) h.push(count);
            return h.length ? h : [0];
        });

        const cHints = [];
        for (let c = 0; c < GRID_SIZE; c++) {
            const h = [];
            let count = 0;
            for (let r = 0; r < GRID_SIZE; r++) {
                if (sol[r][c]) count++;
                else if (count > 0) { h.push(count); count = 0; }
            }
            if (count > 0) h.push(count);
            cHints.push(h.length ? h : [0]);
        }

        setRowHints(rHints);
        setColHints(cHints);

        // Reset Grid
        setGrid(Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)));
        setGameState('playing');
    };

    const handleCellClick = (r: number, c: number, type: 'fill' | 'mark') => {
        if (gameState !== 'playing') return;

        const newGrid = [...grid.map(row => [...row])];
        if (type === 'fill') {
            newGrid[r][c] = newGrid[r][c] === true ? null : true;
        } else {
            newGrid[r][c] = newGrid[r][c] === false ? null : false; // false = X mark
        }
        setGrid(newGrid);

        checkWin(newGrid);
    };

    const checkWin = (g: (boolean | null)[][]) => {
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                const isFilledNode = g[r][c] === true;
                const shouldBeFilled = solution[r][c];
                if (isFilledNode !== shouldBeFilled) return;
            }
        }
        setGameState('won');
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-gray-100 dark:bg-zinc-900 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                <ArrowLeft />
            </button>

            <h1 className="text-3xl font-bold mb-8 dark:text-white flex items-center gap-2"><Grid3X3 /> PIXEL DECODE</h1>

            <div className="flex flex-col items-center gap-2 bg-white dark:bg-zinc-800 p-8 rounded-xl shadow-xl">
                <div className="flex">
                    <div className="w-24"></div> {/* Corner spacer */}
                    <div className="flex gap-1">
                        {colHints.map((hints, i) => (
                            <div key={i} className="w-12 flex flex-col justify-end items-center pb-2 text-sm font-mono dark:text-gray-300">
                                {hints.map((h, j) => <div key={j}>{h}</div>)}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex gap-1">
                    <div className="flex flex-col gap-1">
                        {rowHints.map((hints, i) => (
                            <div key={i} className="h-12 w-24 flex justify-end items-center pr-4 gap-2 text-sm font-mono dark:text-gray-300">
                                {hints.map((h, j) => <div key={j}>{h}</div>)}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-5 gap-1 border-2 border-gray-400 dark:border-gray-600 bg-gray-300 dark:bg-gray-700">
                        {grid.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => handleCellClick(r, c, 'fill')}
                                onContextMenu={(e) => { e.preventDefault(); handleCellClick(r, c, 'mark'); }}
                                className={`
                                    w-12 h-12 flex items-center justify-center cursor-pointer transition-colors
                                    ${cell === true ? 'bg-black dark:bg-blue-500' : 'bg-white dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-800'}
                                    ${cell === false ? 'text-red-500 font-bold' : ''}
                                `}
                            >
                                {cell === false && 'X'}
                            </div>
                        )))}
                    </div>
                </div>

                <div className="mt-6 text-sm text-gray-500">
                    Left click to Fill · Right click to Mark X
                </div>
            </div>

            {gameState === 'won' && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center backdrop-blur-sm">
                    <h2 className="text-5xl font-bold text-white mb-8 animate-bounce">DECODED!</h2>
                    <button onClick={initGame} className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2">
                        <RefreshCw /> Next Code
                    </button>
                </div>
            )}
        </div>
    );
}
