"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Flag, Bomb } from 'lucide-react';

const SIZE = 10;
const MINES = 15;

interface Cell {
    mine: boolean;
    revealed: boolean;
    flagged: boolean;
    neighbors: number;
}

export default function Minesweeper() {
    const router = useRouter();
    const [grid, setGrid] = useState<Cell[][]>([]);
    const [gameOver, setGameOver] = useState(false);
    const [won, setWon] = useState(false);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        let g: Cell[][] = Array(SIZE).fill(null).map(() => Array(SIZE).fill(null).map(() => ({
            mine: false, revealed: false, flagged: false, neighbors: 0
        })));

        // Place Mines
        let m = 0;
        while (m < MINES) {
            const r = Math.floor(Math.random() * SIZE);
            const c = Math.floor(Math.random() * SIZE);
            if (!g[r][c].mine) {
                g[r][c].mine = true;
                m++;
            }
        }

        // Cal Neighbors
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (!g[r][c].mine) {
                    let n = 0;
                    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && g[nr][nc].mine) n++;
                    }
                    g[r][c].neighbors = n;
                }
            }
        }

        setGrid(g);
        setGameOver(false);
        setWon(false);
    };

    const reveal = (r: number, c: number) => {
        if (gameOver || won || grid[r][c].revealed || grid[r][c].flagged) return;

        const newGrid = grid.map(row => row.map(cell => ({ ...cell })));

        if (newGrid[r][c].mine) {
            newGrid[r][c].revealed = true;
            // Reveal all mines
            newGrid.forEach(row => row.forEach(cell => { if (cell.mine) cell.revealed = true; }));
            setGrid(newGrid);
            setGameOver(true);
            return;
        }

        floodFill(newGrid, r, c);
        setGrid(newGrid);

        // Check Win (All non-mines revealed)
        const unrevealedSafe = newGrid.flat().filter(cell => !cell.mine && !cell.revealed).length;
        if (unrevealedSafe === 0) setWon(true);
    };

    const floodFill = (g: Cell[][], r: number, c: number) => {
        if (r < 0 || r >= SIZE || c < 0 || c >= SIZE || g[r][c].revealed) return;

        g[r][c].revealed = true;
        if (g[r][c].neighbors === 0) {
            for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) floodFill(g, r + dr, c + dc);
        }
    };

    const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
        e.preventDefault();
        if (gameOver || won || grid[r][c].revealed) return;
        const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
        newGrid[r][c].flagged = !newGrid[r][c].flagged;
        setGrid(newGrid);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-800 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-bold text-red-400 mb-8 flex items-center gap-2"><Flag /> MINE SWEEPER</h1>

            <div className="bg-zinc-700 p-4 rounded shadow-2xl inline-block" onContextMenu={e => e.preventDefault()}>
                {grid.map((row, r) => (
                    <div key={r} className="flex">
                        {row.map((cell, c) => (
                            <div
                                key={c}
                                onClick={() => reveal(r, c)}
                                onContextMenu={(e) => toggleFlag(e, r, c)}
                                className={`
                                    w-10 h-10 border border-zinc-600 flex items-center justify-center font-bold text-lg cursor-pointer
                                    ${cell.revealed ? (cell.mine ? 'bg-red-500' : 'bg-zinc-300 text-zinc-900') : 'bg-zinc-500 hover:bg-zinc-400'}
                                `}
                            >
                                {cell.revealed && cell.mine && <Bomb size={24} />}
                                {cell.revealed && !cell.mine && cell.neighbors > 0 && cell.neighbors}
                                {!cell.revealed && cell.flagged && <Flag size={20} className="text-red-300" />}
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {(gameOver || won) && (
                <div className="mt-8 text-center animate-in zoom-in">
                    <div className={`text-3xl font-bold mb-4 ${won ? 'text-green-400' : 'text-red-500'}`}>
                        {won ? 'SECTOR CLEARED' : 'DETONATION DETECTED'}
                    </div>
                    <button onClick={initGame} className="bg-white text-black px-6 py-2 rounded font-bold flex items-center gap-2 mx-auto hover:bg-gray-200">
                        <RefreshCw /> Restart
                    </button>
                </div>
            )}
        </div>
    );
}
