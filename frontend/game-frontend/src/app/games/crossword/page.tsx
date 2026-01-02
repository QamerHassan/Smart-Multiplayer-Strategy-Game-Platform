"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Type } from 'lucide-react';

// Static Layout for simplicity
// 8x8 Grid
// . = block, char = answer
const LAYOUT = [
    ".REACT..",
    "NEXT..AI",
    ".D....P.",
    ".U..DATA",
    ".X....I.",
    "CODE..C.",
    "..NODE..",
    "STACK..."
    // Note: This needs valid words.
    // REACT
    // REDUX (Vertical? R..D..U..X)
    // Let's do a smaller valid puzzle manual definition.
];

const PUZZLE = {
    // 6x6
    grid: [
        ['R', 'E', 'A', 'C', 'T', '#'],
        ['#', 'R', '#', 'O', '#', '#'],
        ['J', 'R', 'S', 'O', 'N', '#'],
        ['#', '#', 'Q', 'L', '#', 'A'],
        ['#', 'W', 'L', '#', 'P', 'P'],
        ['#', 'E', '#', '#', '#', 'I']
    ],
    clues: {
        across: [
            { id: 1, n: 1, text: 'Popular UI Library', d: 'across', r: 0, c: 0 },
            { id: 3, n: 3, text: 'Data format', d: 'across', r: 2, c: 0 },
            { id: 4, n: 4, text: 'Database query lang (rev)', d: 'across', r: 3, c: 2 }, // SQL reversed.. wait.. SQL is S Q L. c=2 is Q? No. Let's fix grid.
        ],
        down: [
            { id: 2, n: 2, text: 'Logic failure', d: 'down', r: 0, c: 1 }, // E R R O R? E R .. W E ??
        ]
    }
};

// Better Approach: List of words and positions
const WORDS = [
    { n: 1, d: 'across', r: 0, c: 0, answer: 'REACT', clue: 'Frontend Library' },
    { n: 2, d: 'down', r: 0, c: 2, answer: 'API', clue: 'Backend Interface' },
    { n: 3, d: 'across', r: 2, c: 0, answer: 'CACHE', clue: 'Temp Storage' },
    { n: 4, d: 'down', r: 2, c: 0, answer: 'CSS', clue: 'Styling Language' },
    { n: 5, d: 'across', r: 4, c: 1, answer: 'NODE', clue: 'JS Runtime' },
    { n: 6, d: 'down', r: 0, c: 4, answer: 'TOKEN', clue: 'Auth Key' },
];
// Grid mapping:
// R E A P T (Wait REACT is 5)
//     P   O
// C A C H E
// S   I   E
// S N O D E
//
// 5x5 Grid?
// 01234
// REA.T (No)
// Let's use 6x6
// R E A C T .
// . . P . O .
// C A C H E .
// S . I . K .
// S N O D E .
// . . . . N .

export default function Crossword() {
    const router = useRouter();
    const [grid, setGrid] = useState<string[][]>([]);
    const [userGrid, setUserGrid] = useState<string[][]>([]);
    const [selected, setSelected] = useState<{ r: number, c: number } | null>(null);
    const [gameState, setGameState] = useState<'playing' | 'won'>('playing');

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        const g = Array(6).fill(null).map(() => Array(6).fill('#')); // # is block
        const ug = Array(6).fill(null).map(() => Array(6).fill('#'));

        WORDS.forEach(w => {
            const letters = w.answer.split('');
            for (let i = 0; i < letters.length; i++) {
                const r = w.d === 'across' ? w.r : w.r + i;
                const c = w.d === 'across' ? w.c + i : w.c;
                g[r][c] = letters[i];
                ug[r][c] = ''; // Empty slot for user
            }
        });

        setGrid(g);
        setUserGrid(ug);
        setGameState('playing');
        setSelected(null);
    };

    const handleCellClick = (r: number, c: number) => {
        if (grid[r][c] === '#') return;
        setSelected({ r, c });
    };

    const handleKey = (e: React.KeyboardEvent) => {
        if (!selected || gameState !== 'playing') return;

        const { r, c } = selected;

        if (/^[a-zA-Z]$/.test(e.key)) {
            const val = e.key.toUpperCase();
            const newUg = [...userGrid.map(row => [...row])];
            newUg[r][c] = val;
            setUserGrid(newUg);

            checkWin(newUg);

            // Auto advance (Simplified - Just move right for now)
            if (c < 5 && grid[r][c + 1] !== '#') setSelected({ r, c: c + 1 });
        }

        if (e.key === 'Backspace') {
            const newUg = [...userGrid.map(row => [...row])];
            newUg[r][c] = '';
            setUserGrid(newUg);
        }
    };

    const checkWin = (ug: string[][]) => {
        for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 6; c++) {
                if (grid[r][c] !== '#' && ug[r][c] !== grid[r][c]) return;
            }
        }
        setGameState('won');
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-zinc-900 relative" onKeyDown={handleKey} tabIndex={0}>
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-bold text-white mb-8 flex items-center gap-2"><Type /> WORD MATRIX</h1>

            <div className="flex gap-12 items-start">
                {/* Grid */}
                <div className="bg-black p-2 border-4 border-zinc-700 shadow-2xl">
                    <div className="grid grid-cols-6 gap-px bg-zinc-600">
                        {userGrid.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => handleCellClick(r, c)}
                                className={`
                                    w-12 h-12 flex items-center justify-center text-xl font-bold uppercase cursor-pointer select-none relative
                                    ${grid[r][c] === '#' ? 'bg-zinc-800 cursor-default' : 'bg-white'}
                                    ${selected?.r === r && selected?.c === c ? 'bg-yellow-200 ring-2 ring-yellow-400 z-10' : ''}
                                `}
                            >
                                {/* Clue Number Overlay */}
                                {WORDS.map(w => (w.r === r && w.c === c) ? <span key={w.n} className="absolute top-0.5 left-0.5 text-[8px] leading-none text-zinc-500">{w.n}</span> : null)}
                                {cell}
                            </div>
                        )))}
                    </div>
                </div>

                {/* Clues */}
                <div className="w-64 flex flex-col gap-6">
                    <div className="glass-panel p-4 rounded-xl border border-white/10">
                        <h3 className="text-zinc-400 font-bold mb-2 uppercase text-xs tracking-widest border-b border-white/10 pb-1">Across</h3>
                        <ul className="text-sm space-y-2">
                            {WORDS.filter(w => w.d === 'across').map(w => (
                                <li key={w.n} className="text-zinc-300"><span className="font-bold text-white mr-2">{w.n}.</span>{w.clue}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="glass-panel p-4 rounded-xl border border-white/10">
                        <h3 className="text-zinc-400 font-bold mb-2 uppercase text-xs tracking-widest border-b border-white/10 pb-1">Down</h3>
                        <ul className="text-sm space-y-2">
                            {WORDS.filter(w => w.d === 'down').map(w => (
                                <li key={w.n} className="text-zinc-300"><span className="font-bold text-white mr-2">{w.n}.</span>{w.clue}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {gameState === 'won' && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm">
                    <div className="text-5xl font-bold text-green-400 mb-4">PUZZLE SOLVED</div>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                        <RefreshCw /> Reset Matrix
                    </button>
                </div>
            )}
        </div>
    );
}
