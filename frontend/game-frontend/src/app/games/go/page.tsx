"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Circle } from 'lucide-react';

const SIZE = 9;

export default function Go() {
    const router = useRouter();
    const [board, setBoard] = useState<(string | null)[][]>([]);
    const [turn, setTurn] = useState<'black' | 'white'>('black');
    const [captured, setCaptured] = useState({ black: 0, white: 0 });
    const [lastBoard, setLastBoard] = useState<(string | null)[][] | null>(null); // For Ko rule (simple check)

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        setBoard(Array(SIZE).fill(null).map(() => Array(SIZE).fill(null)));
        setTurn('black');
        setCaptured({ black: 0, white: 0 });
        setLastBoard(null);
    };

    const handlePlace = (r: number, c: number) => {
        if (board[r][c] !== null) return;

        // Try placing stone
        const nextBoard = board.map(row => [...row]);
        nextBoard[r][c] = turn;

        // Check Captures (Opponent stones with no liberties)
        const opponent = turn === 'black' ? 'white' : 'black';
        const capturedStones: { r: number, c: number }[] = [];

        // Check neighbors for opponent groups
        const neighbors = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        neighbors.forEach(([dr, dc]) => {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && nextBoard[nr][nc] === opponent) {
                const group = getGroup(nextBoard, nr, nc, opponent);
                if (countLiberties(nextBoard, group) === 0) {
                    capturedStones.push(...group);
                }
            }
        });

        // Remove Captured
        capturedStones.forEach(s => nextBoard[s.r][s.c] = null);

        // Suicide Check: If placed stone has 0 liberties (and didn't capture anything), illegal
        const selfGroup = getGroup(nextBoard, r, c, turn);
        if (countLiberties(nextBoard, selfGroup) === 0 && capturedStones.length === 0) {
            alert("Suicide move not allowed");
            return;
        }

        // Ko Rule Check (Simplified: exact board state repeat)
        if (lastBoard && JSON.stringify(nextBoard) === JSON.stringify(lastBoard)) {
            alert("Ko: Cannot repeat previous board state immediately");
            return;
        }

        // Apply Move
        setLastBoard(board);
        setBoard(nextBoard);
        if (capturedStones.length > 0) {
            setCaptured(prev => ({
                ...prev,
                [turn]: prev[turn] + capturedStones.length
            }));
        }
        setTurn(opponent);
    };

    const getGroup = (b: (string | null)[][], r: number, c: number, color: string) => {
        const group: { r: number, c: number }[] = [];
        const visited = new Set<string>();
        const stack = [{ r, c }];

        while (stack.length > 0) {
            const curr = stack.pop()!;
            const key = `${curr.r},${curr.c}`;
            if (visited.has(key)) continue;
            visited.add(key);
            group.push(curr);

            [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => {
                const nr = curr.r + dr, nc = curr.c + dc;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && b[nr][nc] === color) {
                    stack.push({ r: nr, c: nc });
                }
            });
        }
        return group;
    };

    const countLiberties = (b: (string | null)[][], group: { r: number, c: number }[]) => {
        const liberties = new Set<string>();
        group.forEach(stone => {
            [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => {
                const nr = stone.r + dr, nc = stone.c + dc;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && b[nr][nc] === null) {
                    liberties.add(`${nr},${nc}`);
                }
            });
        });
        return liberties.size;
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-stone-200 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-black/50 hover:text-black z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-serif text-stone-800 mb-8 tracking-widest">GO PROTOCOL</h1>

            <div className="flex gap-12 items-start">
                {/* Sidebar */}
                <div className="w-48 bg-white p-6 rounded-lg shadow-lg">
                    <div className="mb-6">
                        <div className="text-xs uppercase text-stone-500 mb-1">Turn</div>
                        <div className="flex items-center gap-2 font-bold text-xl uppercase">
                            <div className={`w-4 h-4 rounded-full ${turn === 'black' ? 'bg-black' : 'bg-white border-2 border-black'}`}></div>
                            {turn}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <div className="text-xs uppercase text-stone-500">Black Captures</div>
                            <div className="text-2xl font-mono">{captured.black}</div>
                        </div>
                        <div>
                            <div className="text-xs uppercase text-stone-500">White Captures</div>
                            <div className="text-2xl font-mono">{captured.white}</div>
                        </div>
                    </div>
                    <button onClick={initGame} className="mt-8 w-full py-2 bg-stone-800 text-white rounded hover:bg-stone-700">Reset</button>
                </div>

                {/* Board */}
                <div className="bg-[#DCB35C] p-8 rounded-lg shadow-2xl relative">
                    <div className="grid grid-cols-9 gap-0 relative z-10">
                        {board.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => handlePlace(r, c)}
                                className="w-10 h-10 md:w-12 md:h-12 relative cursor-pointer"
                            >
                                {/* Grid Lines */}
                                <div className="absolute top-1/2 left-0 w-full h-px bg-black"></div>
                                <div className="absolute top-0 left-1/2 w-px h-full bg-black"></div>

                                {/* Star points (Hoshi) */}
                                {((r === 2 && c === 2) || (r === 2 && c === 6) || (r === 6 && c === 2) || (r === 6 && c === 6) || (r === 4 && c === 4)) && (
                                    <div className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-black -translate-x-1/2 -translate-y-1/2"></div>
                                )}

                                {/* Stone */}
                                {cell && (
                                    <div className={`
                                        absolute top-1/2 left-1/2 w-[90%] h-[90%] rounded-full -translate-x-1/2 -translate-y-1/2 shadow-md
                                        ${cell === 'black' ? 'bg-black' : 'bg-white'}
                                     `}></div>
                                )}

                                {/* Hover Ghost */}
                                {!cell && (
                                    <div className={`
                                        opacity-0 hover:opacity-50 absolute top-1/2 left-1/2 w-[80%] h-[80%] rounded-full -translate-x-1/2 -translate-y-1/2
                                        ${turn === 'black' ? 'bg-black' : 'bg-white'}
                                    `}></div>
                                )}
                            </div>
                        )))}
                    </div>
                </div>
            </div>
        </div>
    );
}
