"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Trophy, Cpu } from 'lucide-react';

// Types
type Player = 'red' | 'blue';
type Piece = { player: Player; isKing: boolean } | null;
type Board = Piece[][];

const BOARD_SIZE = 8;

export default function BinaryCheckers() {
    const router = useRouter();
    const [board, setBoard] = useState<Board>([]);
    const [currentPlayer, setCurrentPlayer] = useState<Player>('red'); // Red = Player, Blue = AI
    const [selectedPos, setSelectedPos] = useState<{ r: number; c: number } | null>(null);
    const [possibleMoves, setPossibleMoves] = useState<{ r: number; c: number }[]>([]);
    const [winner, setWinner] = useState<Player | 'draw' | null>(null);
    const [score, setScore] = useState({ red: 0, blue: 0 });
    const [aiThinking, setAiThinking] = useState(false);

    // Initialize Board
    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        const newBoard: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                if ((r + c) % 2 === 1) {
                    if (r < 3) newBoard[r][c] = { player: 'blue', isKing: false }; // AI
                    if (r > 4) newBoard[r][c] = { player: 'red', isKing: false };  // Player
                }
            }
        }
        setBoard(newBoard);
        setCurrentPlayer('red');
        setWinner(null);
        setScore({ red: 0, blue: 0 });
    };

    // AI Turn
    useEffect(() => {
        if (currentPlayer === 'blue' && !winner) {
            setAiThinking(true);
            setTimeout(makeAiMove, 1000);
        }
    }, [currentPlayer, winner]);

    const getValidMoves = (b: Board, player: Player) => {
        const moves: { from: { r: number, c: number }, to: { r: number, c: number }, jump: { r: number, c: number } | null }[] = [];

        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                if (b[r][c]?.player === player) {
                    const piece = b[r][c]!;
                    const directions = piece.isKing ? [-1, 1] : (player === 'red' ? [-1] : [1]);

                    for (const dr of directions) {
                        for (const dc of [-1, 1]) {
                            // Simple Move
                            if (isValidPos(r + dr, c + dc) && b[r + dr][c + dc] === null) {
                                moves.push({ from: { r, c }, to: { r: r + dr, c: c + dc }, jump: null });
                            }

                            // Jump
                            if (isValidPos(r + dr * 2, c + dc * 2) &&
                                b[r + dr * 2][c + dc * 2] === null &&
                                b[r + dr][c + dc]?.player &&
                                b[r + dr][c + dc]?.player !== player) {
                                moves.push({ from: { r, c }, to: { r: r + dr * 2, c: c + dc * 2 }, jump: { r: r + dr, c: c + dc } });
                            }
                        }
                    }
                }
            }
        }
        return moves;
    };

    const isValidPos = (r: number, c: number) => r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;

    const handleCellClick = (r: number, c: number) => {
        if (winner || currentPlayer === 'blue' || aiThinking) return;

        const clickedPiece = board[r][c];

        // Select Piece
        if (clickedPiece?.player === 'red') {
            setSelectedPos({ r, c });
            const moves = getValidMoves(board, 'red')
                .filter(m => m.from.r === r && m.from.c === c)
                .map(m => m.to);
            setPossibleMoves(moves);
            return;
        }

        // Move to empty spot
        if (selectedPos && !clickedPiece) {
            const validMove = getValidMoves(board, 'red').find(
                m => m.from.r === selectedPos.r && m.from.c === selectedPos.c && m.to.r === r && m.to.c === c
            );

            if (validMove) {
                executeMove(validMove);
            }
        }
    };

    const executeMove = (move: { from: { r: number, c: number }, to: { r: number, c: number }, jump: { r: number, c: number } | null }) => {
        const newBoard = [...board.map(row => [...row])];
        const piece = newBoard[move.from.r][move.from.c]!;

        // Move Piece
        newBoard[move.to.r][move.to.c] = piece;
        newBoard[move.from.r][move.from.c] = null;

        // Handle Jump
        if (move.jump) {
            newBoard[move.jump.r][move.jump.c] = null;
            if (piece.player === 'red') setScore(s => ({ ...s, red: s.red + 1 }));
            else setScore(s => ({ ...s, blue: s.blue + 1 }));
        }

        // King Promotion
        if ((piece.player === 'red' && move.to.r === 0) || (piece.player === 'blue' && move.to.r === BOARD_SIZE - 1)) {
            piece.isKing = true;
        }

        setBoard(newBoard);
        setSelectedPos(null);
        setPossibleMoves([]);
        checkWinner(newBoard);
        setCurrentPlayer(prev => prev === 'red' ? 'blue' : 'red');
    };

    const makeAiMove = () => {
        const moves = getValidMoves(board, 'blue');
        if (moves.length === 0) {
            setWinner('red');
            setAiThinking(false);
            return;
        }

        // Simple AI: Prioritize jumps, then random
        const jumps = moves.filter(m => m.jump);
        const move = jumps.length > 0
            ? jumps[Math.floor(Math.random() * jumps.length)]
            : moves[Math.floor(Math.random() * moves.length)];

        executeMove(move);
        setAiThinking(false);
    };

    const checkWinner = (b: Board) => {
        const redCount = b.flat().filter(p => p?.player === 'red').length;
        const blueCount = b.flat().filter(p => p?.player === 'blue').length;

        if (blueCount === 0) setWinner('red');
        else if (redCount === 0) setWinner('blue');
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-zinc-950 relative overflow-hidden">
            {/* Background Effect */}
            <div className="absolute inset-0 z-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 via-zinc-950 to-zinc-950"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors z-20">
                <ArrowLeft size={20} /> Lobby
            </button>

            <div className="flex gap-12 items-start relative z-10">
                {/* Game Board */}
                <div className="flex flex-col items-center gap-6">
                    <div className="flex items-center justify-between w-full mb-2">
                        <div className={`flex items-center gap-2 ${currentPlayer === 'blue' ? 'text-blue-400 animate-pulse' : 'text-gray-500'}`}>
                            <Cpu size={24} /> AI Opponent
                        </div>
                        <div className={`flex items-center gap-2 ${currentPlayer === 'red' ? 'text-red-400 animate-pulse' : 'text-gray-500'}`}>
                            <div className="w-4 h-4 rounded-full bg-red-500"></div> You
                        </div>
                    </div>

                    <div className="grid grid-cols-8 gap-0 border-8 border-zinc-800 rounded-lg shadow-2xl bg-zinc-900">
                        {board.map((row, r) => row.map((piece, c) => {
                            const isDark = (r + c) % 2 === 1;
                            const isSelected = selectedPos?.r === r && selectedPos?.c === c;
                            const isPossible = possibleMoves.some(m => m.r === r && m.c === c);

                            return (
                                <div
                                    key={`${r}-${c}`}
                                    onClick={() => handleCellClick(r, c)}
                                    className={`
                                        w-12 h-12 md:w-16 md:h-16 flex items-center justify-center relative
                                        ${isDark ? 'bg-zinc-800' : 'bg-zinc-300'}
                                        ${isPossible ? 'cursor-pointer' : ''}
                                    `}
                                >
                                    {isPossible && <div className="absolute w-4 h-4 bg-green-500/50 rounded-full animate-ping" />}

                                    {piece && (
                                        <div
                                            className={`
                                                w-[80%] h-[80%] rounded-full shadow-[0_4px_6px_rgba(0,0,0,0.5)] transition-all duration-300
                                                ${piece.player === 'red' ? 'bg-gradient-to-br from-red-500 to-red-700' : 'bg-gradient-to-br from-blue-500 to-blue-700'}
                                                ${isSelected ? 'ring-4 ring-yellow-400 scale-110' : ''}
                                                ${piece.isKing ? 'border-4 border-yellow-400' : ''}
                                            `}
                                        >
                                            {piece.isKing && <div className="flex items-center justify-center h-full text-yellow-300 text-xs">👑</div>}
                                        </div>
                                    )}
                                </div>
                            );
                        }))}
                    </div>

                    {winner && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg z-50 backdrop-blur-sm">
                            <h1 className="text-5xl font-bold text-white mb-4 animate-bounce">
                                {winner === 'red' ? 'VICTORY' : 'DEFEAT'}
                            </h1>
                            <button
                                onClick={initGame}
                                className="bg-primary hover:bg-primary/80 px-8 py-3 rounded-full font-bold text-white flex items-center gap-2"
                            >
                                <RefreshCw size={20} /> Play Again
                            </button>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="hidden md:flex flex-col gap-6 w-64 pt-12">
                    <div className="glass-panel p-6 rounded-xl border border-white/10">
                        <h2 className="text-gray-400 text-sm uppercase mb-4 flex items-center gap-2"><Trophy size={16} /> Captured</h2>
                        <div className="flex justify-between items-center text-sm mb-2">
                            <span className="text-red-400">Red (You)</span>
                            <span className="font-mono text-xl">{score.red}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-blue-400">Blue (AI)</span>
                            <span className="font-mono text-xl">{score.blue}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
