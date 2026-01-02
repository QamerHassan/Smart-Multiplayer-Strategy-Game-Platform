"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Zap, Skull, Shield, Crown } from 'lucide-react';

// Type Definitions
type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
type Color = 'w' | 'b';

interface Piece {
    type: PieceType;
    color: Color;
    coherence: number; // 0-100 Quantum Health
}

interface Square {
    piece: Piece | null;
    isSuperposition: boolean; // 50% chance to not exist when interacted
}

const BOARD_SIZE = 8;
const INITIAL_COHERENCE = 100;

export default function QuantumChess() {
    const router = useRouter();
    const [board, setBoard] = useState<Square[][]>([]);
    const [turn, setTurn] = useState<Color>('w');
    const [selected, setSelected] = useState<{ r: number, c: number } | null>(null);
    const [validMoves, setValidMoves] = useState<{ r: number, c: number }[]>([]);
    const [gameOver, setGameOver] = useState<string | null>(null);
    const [log, setLog] = useState<string[]>([]);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        const newBoard: Square[][] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill({ piece: null, isSuperposition: false }));

        // Setup Function
        const placeRow = (row: number, color: Color, types: PieceType[]) => {
            types.forEach((type, col) => {
                newBoard[row][col] = {
                    piece: { type, color, coherence: INITIAL_COHERENCE },
                    isSuperposition: false
                };
            });
        };

        const backRow: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
        const pawnRow: PieceType[] = Array(8).fill('p');

        placeRow(0, 'b', backRow);
        placeRow(1, 'b', pawnRow);
        placeRow(6, 'w', pawnRow);
        placeRow(7, 'w', backRow);

        setBoard(newBoard);
        setTurn('w');
        setGameOver(null);
        setLog(["Game Initialized. System Coherence: 100%"]);
    };

    const getSymbol = (piece: Piece) => {
        const symbols: Record<string, string> = {
            'w-k': '♔', 'w-q': '♕', 'w-r': '♖', 'w-b': '♗', 'w-n': '♘', 'w-p': '♙',
            'b-k': '♚', 'b-q': '♛', 'b-r': '♜', 'b-b': '♝', 'b-n': '♞', 'b-p': '♟︎'
        };
        return symbols[`${piece.color}-${piece.type}`];
    };

    const handleSquareClick = (r: number, c: number) => {
        if (gameOver) return;

        const square = board[r][c];

        // Select Piece
        if (selected === null) {
            if (square.piece && square.piece.color === turn) {
                setSelected({ r, c });
                calculateMoves(r, c, square.piece);
            }
        }
        // Move or Deselect
        else {
            if (selected.r === r && selected.c === c) {
                setSelected(null);
                setValidMoves([]);
            } else if (validMoves.find(m => m.r === r && m.c === c)) {
                executeMove(selected, { r, c });
            } else if (square.piece && square.piece.color === turn) {
                // Change selection
                setSelected({ r, c });
                calculateMoves(r, c, square.piece);
            }
        }
    };

    const calculateMoves = (row: number, col: number, piece: Piece) => {
        const moves: { r: number, c: number }[] = [];

        // Simplified Logic for "Quantumness" - Almost all moves allowed but distance costs Coherence
        const addIfValid = (r: number, c: number) => {
            if (r >= 0 && r < 8 && c >= 0 && c < 8) {
                const target = board[r][c];
                if (!target.piece || target.piece.color !== piece.color) {
                    moves.push({ r, c });
                }
            }
        };

        // Pawn (Simplified directional)
        const dir = piece.color === 'w' ? -1 : 1;
        if (piece.type === 'p') {
            addIfValid(row + dir, col);
            if (!board[row + dir][col].piece) { // Double move if clear (simplification: always allow if clear for quantum chaos)
                addIfValid(row + (dir * 2), col);
            }
            addIfValid(row + dir, col + 1); // Captures
            addIfValid(row + dir, col - 1);
        }
        // Knight
        else if (piece.type === 'n') {
            const offs = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
            offs.forEach(o => addIfValid(row + o[0], col + o[1]));
        }
        // King
        else if (piece.type === 'k') {
            for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i != 0 || j != 0) addIfValid(row + i, col + j);
        }
        // Sliding Pieces (Rook, Bishop, Queen)
        else {
            const dirs = [];
            if (piece.type === 'r' || piece.type === 'q') dirs.push([0, 1], [0, -1], [1, 0], [-1, 0]);
            if (piece.type === 'b' || piece.type === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);

            dirs.forEach(d => {
                let currR = row + d[0];
                let currC = col + d[1];
                while (currR >= 0 && currR < 8 && currC >= 0 && currC < 8) {
                    const target = board[currR][currC];
                    if (target.piece) {
                        if (target.piece.color !== piece.color) moves.push({ r: currR, c: currC });
                        break;
                    }
                    moves.push({ r: currR, c: currC });
                    currR += d[0];
                    currC += d[1];
                }
            });
        }

        setValidMoves(moves);
    };

    const executeMove = (from: { r: number, c: number }, to: { r: number, c: number }) => {
        const newBoard = [...board.map(row => [...row])];
        const mover = newBoard[from.r][from.c].piece!;
        const target = newBoard[to.r][to.c].piece;

        let logEntry = "";

        // QUANTUM MECHANIC: Measurement
        // Moving consumes coherence based on distance
        const dist = Math.max(Math.abs(from.r - to.r), Math.abs(from.c - to.c));
        const coherenceCost = Math.floor(dist * 5 + (Math.random() * 10)); // 5-15% per square roughly

        mover.coherence -= coherenceCost;

        // Collision / Collapse
        if (target) {
            // Quantum Battle: Higher coherence has advantage
            const attackRoll = Math.random() * mover.coherence;
            const defendRoll = Math.random() * target.coherence;

            if (attackRoll > defendRoll) {
                // Successful Capture
                logEntry = `${mover.type.toUpperCase()} captured ${target.type.toUpperCase()}. Coherence -${coherenceCost}%`;
                newBoard[to.r][to.c] = { piece: mover, isSuperposition: false };
                newBoard[from.r][from.c] = { piece: null, isSuperposition: false };

                if (target.type === 'k') {
                    setGameOver(`${turn === 'w' ? 'White' : 'Black'} Wins by Quantum Checkmate!`);
                }
            } else {
                // Attack Failed - Attacker Destabilized!
                logEntry = `Attack FAILED! ${mover.type.toUpperCase()} destabilized and vanished.`;
                newBoard[from.r][from.c] = { piece: null, isSuperposition: false }; // Mover dies
                // Target survives but loses coherence
                target.coherence -= 20;
            }
        } else {
            // Move
            newBoard[to.r][to.c] = { piece: mover, isSuperposition: false };
            newBoard[from.r][from.c] = { piece: null, isSuperposition: false };
            logEntry = `${mover.type.toUpperCase()} moved. Coherence at ${Math.max(0, mover.coherence)}%`;
        }

        // Coherence Death Check
        if (mover.coherence <= 0 && newBoard[to.r][to.c].piece === mover) {
            const collapseChance = Math.random();
            if (collapseChance > 0.5) {
                newBoard[to.r][to.c] = { piece: null, isSuperposition: false };
                logEntry += " -> DECAYED due to 0% Coherence!";
            } else {
                logEntry += " -> UNSTABLE (0% Coherence)";
            }
        }

        setBoard(newBoard);
        setLog(prev => [logEntry, ...prev].slice(0, 5));
        setValidMoves([]);
        setSelected(null);
        if (!gameOver) setTurn(turn === 'w' ? 'b' : 'w');

        // Auto-play AI if black
        if (turn === 'w' && !gameOver) {
            setTimeout(() => aiMove(newBoard), 500);
        }
    };

    const aiMove = (currentBoard: Square[][]) => {
        // Very dumb AI: Find a random piece, pick a random move
        const blackPieces: { r: number, c: number, p: Piece }[] = [];
        currentBoard.forEach((row, r) => {
            row.forEach((sq, c) => {
                if (sq.piece && sq.piece.color === 'b') blackPieces.push({ r, c, p: sq.piece });
            });
        });

        if (blackPieces.length === 0) {
            setGameOver("White Wins (Opponent Erased)");
            return;
        }

        let attempts = 0;
        while (attempts < 50) {
            const pick = blackPieces[Math.floor(Math.random() * blackPieces.length)];

            // Calc moves for this piece (logic duplicated from select, sloppy but fast for minigame)
            // Re-using calculateMoves logic is hard because it sets state. 
            // Simplified "try random nearby squares"
            const dr = Math.floor(Math.random() * 5) - 2;
            const dc = Math.floor(Math.random() * 5) - 2;
            const tr = pick.r + dr;
            const tc = pick.c + dc;

            if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8 && (dr !== 0 || dc !== 0)) {
                const target = currentBoard[tr][tc];
                if (!target.piece || target.piece.color === 'w') {
                    // Exec move
                    executeMove({ r: pick.r, c: pick.c }, { r: tr, c: tc });
                    return;
                }
            }
            attempts++;
        }
        // Force pass if stuck
        setTurn('w');
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white p-8 flex flex-col items-center">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3 text-cyan-400">
                <Zap className="fill-cyan-400" /> Quantum Chess
            </h1>
            <p className="text-gray-400 mb-8 max-w-lg text-center">
                Pieces lose <strong>Coherence (HP)</strong> when moving. Attacks are probabilistic based on Coherence.
            </p>

            <div className="flex gap-8 items-start">

                {/* Game Board */}
                <div className="relative p-2 bg-gradient-to-br from-cyan-900 to-blue-900 rounded-lg shadow-[0_0_50px_rgba(34,211,238,0.2)]">
                    <div className="grid grid-cols-8 gap-0.5 border-4 border-black bg-black">
                        {board.map((row, r) => (
                            row.map((sq, c) => (
                                <div
                                    key={`${r}-${c}`}
                                    onClick={() => handleSquareClick(r, c)}
                                    className={`
                                        w-12 h-12 md:w-16 md:h-16 flex items-center justify-center text-3xl select-none cursor-pointer relative
                                        ${(r + c) % 2 === 0 ? 'bg-zinc-800' : 'bg-zinc-700'}
                                        ${selected?.r === r && selected?.c === c ? 'ring-2 ring-cyan-400 z-10' : ''}
                                        ${validMoves.find(m => m.r === r && m.c === c) ? 'after:content-[""] after:absolute after:w-4 after:h-4 after:bg-cyan-500/50 after:rounded-full' : ''}
                                    `}
                                >
                                    {sq.piece && (
                                        <div className={`
                                            relative transition-all duration-300
                                            ${sq.piece.color === 'w' ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]' : 'text-black drop-shadow-[0_0_5px_rgba(255,0,0,0.5)]'}
                                            ${sq.piece.coherence < 30 ? 'opacity-40 blur-[1px]' : ''}
                                        `}>
                                            {getSymbol(sq.piece)}

                                            {/* Coherence Bar */}
                                            <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${sq.piece.color === 'w' ? 'bg-cyan-500' : 'bg-red-500'}`}
                                                    style={{ width: `${sq.piece.coherence}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        ))}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="w-64 space-y-4">
                    <div className="glass-panel p-4 rounded-xl border border-white/10">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold">Status</h2>
                            <span className={`px-2 py-0.5 rounded text-xs uppercase font-bold ${turn === 'w' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-red-500/20 text-red-400'}`}>
                                {turn === 'w' ? 'Your Turn' : 'AI Thinking...'}
                            </span>
                        </div>
                        {gameOver && (
                            <div className="p-3 bg-yellow-500/20 text-yellow-500 border border-yellow-500/50 rounded mb-4 text-center font-bold animate-pulse">
                                {gameOver}
                            </div>
                        )}
                        <button onClick={initGame} className="w-full py-2 bg-white/10 hover:bg-white/20 rounded flex items-center justify-center gap-2 text-sm transition-colors">
                            <RefreshCw size={14} /> Reset Quantum Field
                        </button>
                    </div>

                    <div className="glass-panel p-4 rounded-xl border border-white/10 h-64 overflow-y-auto">
                        <h2 className="font-bold mb-2 text-xs uppercase text-gray-500">Quantum Logs</h2>
                        <div className="space-y-2 font-mono text-xs">
                            {log.map((entry, i) => (
                                <div key={i} className="border-l-2 border-cyan-500/30 pl-2 py-1">
                                    <span className="opacity-50">{i + 1}.</span> {entry}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
