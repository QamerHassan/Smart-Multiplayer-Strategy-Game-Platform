"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Grip } from 'lucide-react';

export default function Game2048() {
    const router = useRouter();
    const [grid, setGrid] = useState(Array(4).fill(null).map(() => Array(4).fill(0)));
    const [score, setScore] = useState(0);

    useEffect(() => {
        initGame();
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    const initGame = () => {
        const g = Array(4).fill(0).map(() => Array(4).fill(0));
        addNumber(g);
        addNumber(g);
        setGrid(g);
        setScore(0);
    };

    const addNumber = (g: number[][]) => {
        const empty = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (g[r][c] === 0) empty.push({ r, c });
        if (empty.length) {
            const { r, c } = empty[Math.floor(Math.random() * empty.length)];
            g[r][c] = Math.random() > 0.9 ? 4 : 2;
        }
    };

    const handleKey = (e: KeyboardEvent) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            setGrid(prev => {
                const newG = prev.map(row => [...row]);
                let moved = false;

                // Unified slide logic happens below for all keys
                return slide(newG, e.key);

                // But actually, just implementing 'move' logic per direction is safer.
                // ... implementing detailed logic.

                // Actually, I'll use a library-free bespoke logic.
                // Up = transpose -> slide left -> transpose

                return slide(newG, e.key);
            });
        }
    };

    const slide = (g: number[][], dir: string) => {
        let rotated = g.map(row => [...row]);
        // Rotate until direction is Left
        let rotations = 0;
        if (dir === 'ArrowUp') rotations = 1; // Left is 0? Wait.
        // Let's standardize: Rotate so moves always go LEFT.
        // Left: 0 rot.
        // Down: 3 rot (270) ? No. 
        // Up: 3 rot (270) -> Left (Up becomes Left relative) ? 
        // Let's calculate:
        // [1,2]       [2,4]
        // [3,4]  -90> [1,3]

        // Simpler: Just 4 custom loops.

        let moved = false;
        let scoreAdd = 0;

        if (dir === 'ArrowLeft') {
            for (let r = 0; r < 4; r++) {
                const row = g[r].filter(x => x);
                for (let i = 0; i < row.length - 1; i++) {
                    if (row[i] === row[i + 1]) { row[i] *= 2; row[i + 1] = 0; scoreAdd += row[i]; moved = true; }
                }
                const newRow = row.filter(x => x);
                while (newRow.length < 4) newRow.push(0);
                if (newRow.join(',') !== g[r].join(',')) moved = true;
                g[r] = newRow;
            }
        }
        else if (dir === 'ArrowRight') {
            for (let r = 0; r < 4; r++) {
                const row = g[r].filter(x => x);
                for (let i = row.length - 1; i > 0; i--) {
                    if (row[i] === row[i - 1]) { row[i] *= 2; row[i - 1] = 0; scoreAdd += row[i]; moved = true; }
                }
                const newRow = row.filter(x => x);
                while (newRow.length < 4) newRow.unshift(0);
                if (newRow.join(',') !== g[r].join(',')) moved = true;
                g[r] = newRow;
            }
        }
        else if (dir === 'ArrowUp') {
            for (let c = 0; c < 4; c++) {
                let col = [g[0][c], g[1][c], g[2][c], g[3][c]].filter(x => x);
                for (let i = 0; i < col.length - 1; i++) {
                    if (col[i] === col[i + 1]) { col[i] *= 2; col[i + 1] = 0; scoreAdd += col[i]; moved = true; }
                }
                const newCol = col.filter(x => x);
                while (newCol.length < 4) newCol.push(0);
                for (let r = 0; r < 4; r++) {
                    if (g[r][c] !== newCol[r]) moved = true;
                    g[r][c] = newCol[r];
                }
            }
        }
        else if (dir === 'ArrowDown') {
            for (let c = 0; c < 4; c++) {
                let col = [g[0][c], g[1][c], g[2][c], g[3][c]].filter(x => x);
                for (let i = col.length - 1; i > 0; i--) {
                    if (col[i] === col[i - 1]) { col[i] *= 2; col[i - 1] = 0; scoreAdd += col[i]; moved = true; }
                }
                const newCol = col.filter(x => x);
                while (newCol.length < 4) newCol.unshift(0);
                for (let r = 0; r < 4; r++) {
                    if (g[r][c] !== newCol[r]) moved = true;
                    g[r][c] = newCol[r];
                }
            }
        }

        if (moved) {
            setScore(s => s + scoreAdd);
            addNumber(g);
        }
        return g;
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-900 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-white mb-8 flex items-center gap-2"><Grip /> NEURAL FUSION</h1>

            <div className="bg-zinc-800 p-4 rounded-xl">
                <div className="grid grid-cols-4 gap-2">
                    {grid.map((row, r) => row.map((val, c) => (
                        <div
                            key={`${r}-${c}`}
                            className={`
                                w-20 h-20 flex items-center justify-center text-3xl font-bold rounded-lg transition-all
                                ${val === 0 ? 'bg-zinc-700' : ''}
                                ${val === 2 ? 'bg-white text-black' : ''}
                                ${val === 4 ? 'bg-amber-100 text-black' : ''}
                                ${val === 8 ? 'bg-orange-300 text-black' : ''}
                                ${val === 16 ? 'bg-orange-500 text-white' : ''}
                                ${val === 32 ? 'bg-red-500 text-white' : ''}
                                ${val === 64 ? 'bg-red-700 text-white' : ''}
                                ${val >= 128 ? 'bg-yellow-500' : ''}
                            `}
                        >
                            {val > 0 && val}
                        </div>
                    )))}
                </div>
            </div>

            <div className="mt-8 text-2xl font-bold text-white">Score: {score}</div>
            <button onClick={initGame} className="mt-4 bg-white text-black px-6 py-2 rounded-full font-bold flex gap-2">
                <RefreshCw /> Reset Array
            </button>
        </div>
    );
}
