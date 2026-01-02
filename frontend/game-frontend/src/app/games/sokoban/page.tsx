"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Box } from 'lucide-react';

// Maps
const LEVELS = [
    [
        "#####",
        "#@$.#",
        "#####"
    ],
    [
        "  #####",
        "###   #",
        "#@$ $ #",
        "### . #",
        "  # . #",
        "  #####"
    ],
    // Add more...
];

export default function Sokoban() {
    const router = useRouter();
    const [levelIdx, setLevelIdx] = useState(0);
    const [grid, setGrid] = useState<string[][]>([]); // ' ', '#', '.', '$', '@', '*' (crate on goal), '+' (player on goal)
    const [playerPos, setPlayerPos] = useState({ r: 0, c: 0 });
    const [moves, setMoves] = useState(0);
    const [won, setWon] = useState(false);

    useEffect(() => {
        loadLevel(0);
    }, []);

    useEffect(() => {
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [playerPos, grid, won]);

    const loadLevel = (idx: number) => {
        const lvl = LEVELS[idx % LEVELS.length];
        const newGrid = lvl.map(row => row.split(''));

        let pr = 0, pc = 0;
        newGrid.forEach((row, r) => row.forEach((cell, c) => {
            if (cell === '@' || cell === '+') {
                pr = r; pc = c;
            }
        }));

        setGrid(newGrid);
        setPlayerPos({ r: pr, c: pc });
        setMoves(0);
        setWon(false);
        setLevelIdx(idx);
    };

    const handleKey = (e: KeyboardEvent) => {
        if (won) return;
        let dr = 0, dc = 0;
        if (e.key === 'ArrowUp') dr = -1;
        if (e.key === 'ArrowDown') dr = 1;
        if (e.key === 'ArrowLeft') dc = -1;
        if (e.key === 'ArrowRight') dc = 1;

        if (dr !== 0 || dc !== 0) move(dr, dc);
    };

    const move = (dr: number, dc: number) => {
        const nr = playerPos.r + dr;
        const nc = playerPos.c + dc;
        const cell = grid[nr][nc]; // target cell

        // Wall
        if (cell === '#') return;

        // Crate
        if (cell === '$' || cell === '*') {
            const nnr = nr + dr;
            const nnc = nc + dc;
            const nextCell = grid[nnr][nnc];

            // Check behind crate
            if (nextCell === '#' || nextCell === '$' || nextCell === '*') return;

            // Push Crate
            updateGrid(playerPos.r, playerPos.c, nr, nc, nnr, nnc);
        } else {
            // Empty walk
            updateGrid(playerPos.r, playerPos.c, nr, nc, null, null);
        }
    };

    const updateGrid = (pr: number, pc: number, nr: number, nc: number, cr: number | null, cc: number | null) => {
        const newGrid = grid.map(row => [...row]);

        // 1. Move Player from (pr, pc) -> (nr, nc)
        // Leave behind: if was '+', leave '.', else ' '
        newGrid[pr][pc] = newGrid[pr][pc] === '+' ? '.' : ' ';

        // Arrive at (nr, nc): 
        // If (nr, nc) was target '.', become '+', else '@'
        // If pushing crate, we are moving ONTO where crate was. Crate was '$' or '*'.
        // If crate was '*', it was on target. So player is now on target -> '+'
        // If crate was '$', player is on empty -> '@'
        const movingOntoTarget = newGrid[nr][nc] === '.' || newGrid[nr][nc] === '*'; // * means crate on target, moving crate implies base was target
        newGrid[nr][nc] = movingOntoTarget ? '+' : '@';

        // 2. Move Crate if applicable to (cr, cc)
        if (cr !== null && cc !== null) {
            // Crate Landing: if (cr, cc) is '.', become '*', else '$'
            const landingOnTarget = newGrid[cr][cc] === '.';
            newGrid[cr][cc] = landingOnTarget ? '*' : '$';
        }

        setGrid(newGrid);
        setPlayerPos({ r: nr, c: nc });
        setMoves(m => m + 1);
        checkWin(newGrid);
    };

    const checkWin = (g: string[][]) => {
        // Win if no '$' exist (all crates are '*')
        const cratesLeft = g.some(row => row.includes('$'));
        if (!cratesLeft) {
            setWon(true);
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-amber-950 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-amber-500 mb-8 flex items-center gap-2 tracking-widest bg-black/30 px-6 py-2 rounded-lg">
                <Box /> CARGO PROTOCOL
            </h1>

            <div className="bg-amber-900/50 p-8 rounded-xl border-4 border-amber-800 shadow-2xl relative">
                <div className="flex flex-col gap-0 border-4 border-amber-950 bg-black">
                    {grid.map((row, r) => (
                        <div key={r} className="flex">
                            {row.map((cell, c) => (
                                <div key={c} className="w-12 h-12 flex items-center justify-center">
                                    {cell === '#' && <div className="w-full h-full bg-stone-600 border border-stone-500"></div>}
                                    {cell === ' ' && <div className="w-full h-full bg-stone-800"></div>}
                                    {cell === '.' && <div className="w-full h-full bg-stone-800 flex items-center justify-center"><div className="w-3 h-3 rounded-full bg-red-500"></div></div>}

                                    {(cell === '$' || cell === '*') && (
                                        <div className={`w-10 h-10 border-2 border-amber-300 bg-amber-600 flex items-center justify-center relative ${cell === '*' ? 'brightness-125' : ''}`}>
                                            <div className="absolute inset-0 border border-amber-900/50 opacity-50 rotate-45"></div>
                                            <div className="absolute inset-0 border border-amber-900/50 opacity-50 -rotate-45"></div>
                                        </div>
                                    )}

                                    {(cell === '@' || cell === '+') && (
                                        <div className="w-8 h-8 rounded-full bg-blue-500 border-2 border-white shadow-lg z-10 animate-pulse">
                                            <div className="w-full h-full bg-stone-800 absolute -z-10 -top-2 -left-2 w-12 h-12"></div> {/* Hack to show floor beneath player? No, simplified */}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>

                {won && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
                        <div className="text-4xl text-green-400 font-black mb-4 uppercase">Delivery Complete</div>
                        <button onClick={() => loadLevel(levelIdx + 1)} className="bg-green-600 text-white px-8 py-3 rounded font-bold hover:scale-105 transition-transform">
                            Next Sector
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-8 text-amber-500/50 uppercase tracking-widest text-sm">
                Steps: {moves} | Arrow Keys to Move
            </div>
        </div>
    );
}
