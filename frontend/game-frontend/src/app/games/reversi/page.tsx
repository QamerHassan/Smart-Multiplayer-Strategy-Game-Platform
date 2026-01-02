"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Disc } from 'lucide-react';

const BOARD_SIZE = 8;

export default function Reversi() {
    const router = useRouter();
    const [board, setBoard] = useState<(string | null)[][]>([]);
    const [turn, setTurn] = useState<'black' | 'white'>('black');
    const [score, setScore] = useState({ black: 2, white: 2 });
    const [winner, setWinner] = useState<string | null>(null);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        const newBoard: (string | null)[][] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
        // Setup center 4 pieces
        newBoard[3][3] = 'white';
        newBoard[3][4] = 'black';
        newBoard[4][3] = 'black';
        newBoard[4][4] = 'white';
        setBoard(newBoard);
        setTurn('black');
        setWinner(null);
        setScore({ black: 2, white: 2 });
    };

    const handleClick = (r: number, c: number) => {
        if (winner || board[r][c] !== null) return;

        // Check valid moves and flipped pieces
        const flipped = getFlippedPieces(board, r, c, turn);
        if (flipped.length > 0) {
            const newBoard = [...board.map(row => [...row])];
            newBoard[r][c] = turn;
            flipped.forEach(p => {
                newBoard[p.r][p.c] = turn;
            });
            setBoard(newBoard);
            updateScore(newBoard);

            const nextTurn = turn === 'black' ? 'white' : 'black';
            if (canMove(newBoard, nextTurn)) {
                setTurn(nextTurn);
            } else if (canMove(newBoard, turn)) {
                // Opponent has no moves, keep turn
                alert(`${nextTurn.toUpperCase()} has no moves! ${turn.toUpperCase()} goes again.`);
            } else {
                endGame(newBoard);
            }
        }
    };

    const getFlippedPieces = (b: (string | null)[][], r: number, c: number, player: string) => {
        const flipped: { r: number, c: number }[] = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];

        directions.forEach(([dr, dc]) => {
            let cr = r + dr;
            let cc = c + dc;
            const potential: { r: number, c: number }[] = [];

            while (cr >= 0 && cr < BOARD_SIZE && cc >= 0 && cc < BOARD_SIZE) {
                if (b[cr][cc] === null) break;
                if (b[cr][cc] === player) {
                    // Found our own piece, capture potential
                    flipped.push(...potential);
                    break;
                }
                // Opponent piece
                potential.push({ r: cr, c: cc });
                cr += dr;
                cc += dc;
            }
        });

        return flipped;
    };

    const canMove = (b: (string | null)[][], player: string) => {
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                if (b[r][c] === null && getFlippedPieces(b, r, c, player).length > 0) return true;
            }
        }
        return false;
    };

    const updateScore = (b: (string | null)[][]) => {
        const flat = b.flat();
        setScore({
            black: flat.filter(c => c === 'black').length,
            white: flat.filter(c => c === 'white').length
        });
    };

    const endGame = (b: (string | null)[][]) => {
        const flat = b.flat();
        const bScore = flat.filter(c => c === 'black').length;
        const wScore = flat.filter(c => c === 'white').length;
        if (bScore > wScore) setWinner('black');
        else if (wScore > bScore) setWinner('white');
        else setWinner('draw');
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-zinc-900 relative">
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_1px,#ffffff05_1px,#ffffff05_2px)] pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-200 to-gray-500 mb-8">REVERSI PROTOCOL</h1>

            <div className="flex flex-col md:flex-row gap-12 items-center">
                {/* Scoreboard */}
                <div className="flex md:flex-col gap-8">
                    <div className={`glass-panel p-6 rounded-2xl border-2 transition-all ${turn === 'black' ? 'border-primary scale-110 shadow-lg shadow-primary/20' : 'border-white/5'}`}>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-8 h-8 rounded-full bg-black border border-gray-600 shadow-inner"></div>
                            <div className="text-xl font-bold text-white">BLACK</div>
                        </div>
                        <div className="text-4xl font-mono text-white text-center">{score.black}</div>
                    </div>

                    <div className={`glass-panel p-6 rounded-2xl border-2 transition-all ${turn === 'white' ? 'border-primary scale-110 shadow-lg shadow-primary/20' : 'border-white/5'}`}>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-8 h-8 rounded-full bg-white shadow-inner"></div>
                            <div className="text-xl font-bold text-white">WHITE</div>
                        </div>
                        <div className="text-4xl font-mono text-white text-center">{score.white}</div>
                    </div>
                </div>

                {/* Board */}
                <div className="bg-green-800 p-2 rounded-lg shadow-2xl border-8 border-gray-800 relative">
                    <div className="grid grid-cols-8 gap-0.5 bg-green-900">
                        {board.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => handleClick(r, c)}
                                className="w-10 h-10 md:w-14 md:h-14 bg-green-700 hover:bg-green-600 flex items-center justify-center cursor-pointer relative"
                            >
                                {/* Valid Move Hint */}
                                {board[r][c] === null && !winner && getFlippedPieces(board, r, c, turn).length > 0 && (
                                    <div className="w-2 h-2 rounded-full bg-black/20"></div>
                                )}

                                {/* Piece */}
                                {cell && (
                                    <div className={`
                                        w-[80%] h-[80%] rounded-full shadow-lg transition-all duration-300 transform scale-100
                                        ${cell === 'black' ? 'bg-gradient-to-br from-gray-800 to-black' : 'bg-gradient-to-br from-gray-100 to-white'}
                                     `}></div>
                                )}
                            </div>
                        )))}
                    </div>

                    {winner && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
                            <div className="text-5xl font-black text-white mb-2">{winner.toUpperCase()} WINS!</div>
                            <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold mt-4 flex items-center gap-2 hover:scale-105 transition-transform">
                                <RefreshCw size={20} /> Rematch Board
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
