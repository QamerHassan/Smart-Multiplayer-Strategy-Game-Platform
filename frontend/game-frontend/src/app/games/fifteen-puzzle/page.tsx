"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Grid } from 'lucide-react';

const SIZE = 4;

export default function FifteenPuzzle() {
    const router = useRouter();
    const [tiles, setTiles] = useState<number[]>([]);
    const [won, setWon] = useState(false);
    const [moves, setMoves] = useState(0);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        let newTiles = Array.from({ length: SIZE * SIZE }, (_, i) => i); // 0 is empty
        // Shuffle (Fisher-Yates) ensuring solvability
        do {
            for (let i = newTiles.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [newTiles[i], newTiles[j]] = [newTiles[j], newTiles[i]];
            }
        } while (!isSolvable(newTiles));

        setTiles(newTiles);
        setMoves(0);
        setWon(false);
    };

    const isSolvable = (arr: number[]) => {
        let inv = 0;
        const nonZero = arr.filter(n => n !== 0);
        for (let i = 0; i < nonZero.length - 1; i++) {
            for (let j = i + 1; j < nonZero.length; j++) {
                if (nonZero[i] > nonZero[j]) inv++;
            }
        }

        const zeroRow = Math.floor(arr.indexOf(0) / SIZE);
        // For even grid size: Solvable if (inversions + row of empty from bottom) is even? Or odd...
        // Wait, standard rule:
        // Even grid (4x4): If blank on even row from bottom (1,3, etc called 0,1,2,3 from top... 0 is even from bottom if bottom is 1? No 3 is even from bottom if bottom is 1.)
        // Let's use simple logic:
        // If width is odd, inversion count must be even.
        // If width is even, (inversion count + row of blank from bottom) is even? 

        // Easier: Just swap last two tiles if not solvable usually works for generation logic if random shuffle.
        // Let's rely on standard check or just re-shuffle.

        // Row of 0 from bottom (1-based count from bottom)
        const rowFromBottom = SIZE - zeroRow;

        if (SIZE % 2 === 0) {
            if (rowFromBottom % 2 === 0) return inv % 2 === 1;
            else return inv % 2 === 0;
        } else {
            return inv % 2 === 0;
        }
    };

    const handleTileClick = (index: number) => {
        if (won) return;
        const emptyIndex = tiles.indexOf(0);
        const r = Math.floor(index / SIZE);
        const c = index % SIZE;
        const er = Math.floor(emptyIndex / SIZE);
        const ec = emptyIndex % SIZE;

        if (Math.abs(r - er) + Math.abs(c - ec) === 1) {
            const newTiles = [...tiles];
            [newTiles[index], newTiles[emptyIndex]] = [newTiles[emptyIndex], newTiles[index]];
            setTiles(newTiles);
            setMoves(m => m + 1);
            checkWin(newTiles);
        }
    };

    const checkWin = (arr: number[]) => {
        // Win if 1,2,3...15,0
        // Wait, normally 1..15, 0.
        // Our init 0..15 generated 0..15 values. 
        // Let's say goal is 1,2,..,15, 0

        for (let i = 0; i < arr.length - 1; i++) {
            if (arr[i] !== i + 1) return;
        }
        if (arr[arr.length - 1] !== 0) return;

        setWon(true);
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-zinc-950 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-zinc-500 mb-8 flex items-center gap-2">SLIDING BLOCK</h1>

            <div className="bg-zinc-800 p-2 rounded-lg shadow-2xl relative">
                <div className="grid grid-cols-4 gap-2 bg-zinc-900 border-4 border-zinc-700 p-2">
                    {tiles.map((num, i) => (
                        <div
                            key={i}
                            onClick={() => handleTileClick(i)}
                            className={`
                                w-20 h-20 md:w-24 md:h-24 flex items-center justify-center text-3xl font-bold rounded cursor-pointer transition-all duration-100 select-none
                                ${num === 0 ? 'bg-transparent cursor-default' : 'bg-zinc-300 text-zinc-900 shadow-[0_4px_0_rgb(113,113,122)] active:shadow-none active:translate-y-1 hover:bg-white'}
                            `}
                        >
                            {num !== 0 && num}
                        </div>
                    ))}
                </div>

                {won && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                        <div className="text-4xl text-green-400 font-bold mb-4">SOLVED!</div>
                        <div className="text-xl text-white mb-6">Moves: {moves}</div>
                        <button onClick={initGame} className="bg-green-600 px-8 py-3 rounded-full font-bold text-white flex items-center gap-2">
                            <RefreshCw /> Play Again
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-8 text-zinc-500 font-mono">MOVES: {moves}</div>
        </div>
    );
}
