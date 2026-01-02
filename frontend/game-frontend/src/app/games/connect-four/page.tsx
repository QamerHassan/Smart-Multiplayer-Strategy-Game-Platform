"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Database } from 'lucide-react';

const ROWS = 6;
const COLS = 7;

export default function ConnectFour() {
    const router = useRouter();
    const [board, setBoard] = useState(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
    const [turn, setTurn] = useState<'R' | 'Y'>('R');
    const [winner, setWinner] = useState<string | null>(null);

    const handleColClick = (c: number) => {
        if (winner) return;

        // Find drop row
        let r = ROWS - 1;
        while (r >= 0 && board[r][c] !== null) r--;

        if (r < 0) return; // Col full

        const newBoard = board.map(row => [...row]);
        newBoard[r][c] = turn;
        setBoard(newBoard);

        if (checkWin(newBoard, r, c, turn)) {
            setWinner(turn);
        } else {
            setTurn(turn === 'R' ? 'Y' : 'R');
        }
    };

    const checkWin = (b: any[][], r: number, c: number, p: string) => {
        // Dirs: Horiz, Vert, Diag, Diag
        const dirs = [
            [[0, 1], [0, -1]],
            [[1, 0], [-1, 0]],
            [[1, 1], [-1, -1]],
            [[1, -1], [-1, 1]]
        ];

        for (const axis of dirs) {
            let count = 1;
            for (const [dr, dc] of axis) {
                let nr = r + dr, nc = c + dc;
                while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === p) {
                    count++;
                    nr += dr;
                    nc += dc;
                }
            }
            if (count >= 4) return true;
        }
        return false;
    };

    const reset = () => {
        setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
        setWinner(null);
        setTurn('R');
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-amber-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-amber-500 mb-8 flex items-center gap-2"><Database /> GRAVITY GRID</h1>

            <div className="bg-blue-900 p-4 rounded-xl shadow-2xl border-b-8 border-blue-950">
                <div className="grid grid-cols-7 gap-3">
                    {/* Columns clickable */}
                    {Array.from({ length: COLS }).map((_, c) => (
                        <div key={c} className="flex flex-col gap-3 cursor-pointer group" onClick={() => handleColClick(c)}>
                            {Array.from({ length: ROWS }).map((_, r) => {
                                const val = board[r][c];
                                return (
                                    <div
                                        key={r}
                                        className={`
                                            w-12 h-12 md:w-16 md:h-16 rounded-full shadow-inner
                                            ${val === 'R' ? 'bg-red-500' : val === 'Y' ? 'bg-yellow-400' : 'bg-blue-950'}
                                            transition-colors duration-300
                                        `}
                                    ></div>
                                );
                            })}

                            {/* Hover indicator */}
                            {!winner && (
                                <div className={`w-12 h-2 md:w-16 rounded-full mx-auto transition-colors ${turn === 'R' ? 'bg-red-500' : 'bg-yellow-400'} opacity-0 group-hover:opacity-100`}></div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {winner && (
                <div className="mt-12 text-center animate-bounce">
                    <div className={`text-4xl font-black mb-4 ${winner === 'R' ? 'text-red-500' : 'text-yellow-400'}`}>
                        {winner === 'R' ? 'RED ALIGNMENT COMPLETE' : 'YELLOW ALIGNMENT COMPLETE'}
                    </div>
                    <button onClick={reset} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto hover:scale-105">
                        <RefreshCw /> Reset Grid
                    </button>
                </div>
            )}
        </div>
    );
}
