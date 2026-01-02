"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Cpu, Trophy, AlertTriangle, Disc } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TicTacToe() {
    const router = useRouter();
    const [board, setBoard] = useState(Array(9).fill(null));
    const [turn, setTurn] = useState<'X' | 'O'>('X'); // X is Player, O is AI
    const [winner, setWinner] = useState<string | null>(null);
    const [isAiTurn, setIsAiTurn] = useState(false);

    // Audio placeholders (in a real app, use useSound)
    const playSound = (type: 'click' | 'win' | 'lose') => {
        // console.log(`Audio: ${type}`);
    };

    const checkWin = (b: any[]) => {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (let l of lines) {
            const [x, y, z] = l;
            if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x];
        }
        return b.every(c => c) ? 'Draw' : null;
    };

    const handleClick = (i: number) => {
        if (board[i] || winner || isAiTurn) return;

        playSound('click');
        const nb = [...board];
        nb[i] = 'X';
        setBoard(nb);
        setTurn('O');

        const w = checkWin(nb);
        if (w) {
            handleWin(w);
        } else {
            setIsAiTurn(true);
        }
    };

    const handleWin = (w: string) => {
        setWinner(w);
        playSound(w === 'X' ? 'win' : 'lose');
    };

    // AI Logic
    useEffect(() => {
        if (isAiTurn && !winner) {
            const timer = setTimeout(() => {
                const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
                if (empty.length > 0) {
                    let move = -1;

                    // 1. Try to Win
                    for (let pos of empty) {
                        const test = [...board]; test[pos] = 'O';
                        if (checkWin(test) === 'O') { move = pos; break; }
                    }

                    // 2. Block Player
                    if (move === -1) {
                        for (let pos of empty) {
                            const test = [...board]; test[pos] = 'X';
                            if (checkWin(test) === 'X') { move = pos; break; }
                        }
                    }

                    // 3. Random
                    if (move === -1) {
                        move = empty[Math.floor(Math.random() * empty.length)];
                    }

                    const nb = [...board];
                    nb[move] = 'O';
                    setBoard(nb);
                    setTurn('X');
                    setIsAiTurn(false);
                    playSound('click');

                    const w = checkWin(nb);
                    if (w) handleWin(w);
                }
            }, 600 + Math.random() * 400); // Random delay for realism
            return () => clearTimeout(timer);
        }
    }, [isAiTurn, winner, board]);

    const reset = () => {
        setBoard(Array(9).fill(null));
        setWinner(null);
        setTurn('X');
        setIsAiTurn(false);
    };

    return (
        <div className="min-h-screen bg-[#0a0a20] text-cyan-500 font-mono relative overflow-hidden flex flex-col items-center justify-center p-4">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(10,10,32,0.9),rgba(10,10,32,0.9)),url('/grid-pattern.svg')] bg-cover opacity-20 pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="z-10 text-center mb-8"
            >
                <div className="flex items-center justify-center gap-3 mb-2">
                    <Cpu className="w-6 h-6 text-fuchsia-500 animate-pulse" />
                    <h1 className="text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
                        LOGIC BREACH
                    </h1>
                    <Cpu className="w-6 h-6 text-fuchsia-500 animate-pulse" />
                </div>
                <p className="text-xs text-blue-300/70 tracking-[0.3em] uppercase">Neural Synchronization Active</p>
            </motion.div>

            {/* Back Button */}
            <button
                onClick={() => router.back()}
                className="absolute top-6 left-6 z-20 text-blue-400/50 hover:text-cyan-400 transition-colors p-2 hover:bg-white/5 rounded-lg"
            >
                <ArrowLeft className="w-6 h-6" />
            </button>

            {/* Game Container */}
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative z-10 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
            >
                {/* Decoration Lines */}
                <div className="absolute -top-1 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
                <div className="absolute -bottom-1 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-fuchsia-500/50 to-transparent" />

                {/* Status Bar */}
                <div className="flex justify-between items-center mb-6 px-2">
                    <div className={`flex items-center gap-2 text-sm transition-all duration-300 ${!isAiTurn && !winner ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'text-gray-600'}`}>
                        <div className={`w-2 h-2 rounded-full ${!isAiTurn && !winner ? 'bg-cyan-400 animate-ping' : 'bg-gray-600'}`} />
                        PLAYER (X)
                    </div>

                    <div className={`flex items-center gap-2 text-sm transition-all duration-300 ${isAiTurn && !winner ? 'text-fuchsia-500 drop-shadow-[0_0_8px_rgba(217,70,239,0.8)]' : 'text-gray-600'}`}>
                        AI CORE (O)
                        <div className={`w-2 h-2 rounded-full ${isAiTurn && !winner ? 'bg-fuchsia-500 animate-ping' : 'bg-gray-600'}`} />
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-3 gap-3">
                    {board.map((cell, i) => (
                        <motion.button
                            key={i}
                            onClick={() => handleClick(i)}
                            whileHover={!cell && !winner && !isAiTurn ? { scale: 1.05, backgroundColor: "rgba(34, 211, 238, 0.1)" } : {}}
                            whileTap={!cell && !winner && !isAiTurn ? { scale: 0.95 } : {}}
                            disabled={!!cell || !!winner || isAiTurn}
                            className={`
                                w-24 h-24 rounded-lg border border-white/5 flex items-center justify-center text-5xl font-bold bg-black/60
                                transition-all duration-300 relative overflow-hidden group
                                ${!cell ? 'hover:border-cyan-500/30 cursor-pointer' : ''}
                                ${cell === 'X' ? 'border-cyan-500/50 shadow-[0_0_20px_rgba(34,211,238,0.2)]' : ''}
                                ${cell === 'O' ? 'border-fuchsia-500/50 shadow-[0_0_20px_rgba(217,70,239,0.2)]' : ''}
                            `}
                        >
                            {/* Scanline Effect */}
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent translate-y-[-100%] group-hover:translate-y-[100%] transition-transform duration-700 pointer-events-none" />

                            <AnimatePresence>
                                {cell === 'X' && (
                                    <motion.div
                                        initial={{ scale: 0, rotate: -45 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,1)]"
                                    >
                                        X
                                    </motion.div>
                                )}
                                {cell === 'O' && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="text-fuchsia-500 drop-shadow-[0_0_10px_rgba(217,70,239,1)]"
                                    >
                                        <Disc size={48} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    ))}
                </div>
            </motion.div>

            {/* Winner Overlay */}
            <AnimatePresence>
                {winner && (
                    <motion.div
                        initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                        animate={{ opacity: 1, backdropFilter: "blur(5px)" }}
                        exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                        className="absolute inset-0 z-50 flex items-center justify-center bg-black/60"
                    >
                        <motion.div
                            initial={{ scale: 0.5, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.5, y: 50 }}
                            className={`
                                p-8 rounded-2xl border-2 flex flex-col items-center gap-4 shadow-[0_0_100px_rgba(0,0,0,0.8)]
                                ${winner === 'X' ? 'bg-cyan-950/90 border-cyan-500' : winner === 'O' ? 'bg-fuchsia-950/90 border-fuchsia-500' : 'bg-zinc-900/90 border-gray-500'}
                            `}
                        >
                            {winner === 'X' && <Trophy className="w-16 h-16 text-cyan-400 animate-bounce" />}
                            {winner === 'O' && <AlertTriangle className="w-16 h-16 text-fuchsia-500 animate-pulse" />}
                            {winner === 'Draw' && <RefreshCw className="w-16 h-16 text-gray-400 animate-spin-slow" />}

                            <h2 className={`text-4xl font-black uppercase tracking-tighter drop-shadow-lg ${winner === 'X' ? 'text-cyan-400' : winner === 'O' ? 'text-fuchsia-500' : 'text-gray-200'}`}>
                                {winner === 'X' ? 'System Override' : winner === 'O' ? 'Critical Failure' : 'Neural Deadlock'}
                            </h2>

                            <p className="text-white/70 text-sm tracking-widest uppercase">
                                {winner === 'X' ? 'Admin Access Granted' : winner === 'O' ? 'AI Dominance Asserted' : 'Simulation Inconclusive'}
                            </p>

                            <button
                                onClick={reset}
                                className={`
                                    mt-4 px-8 py-3 rounded-full font-bold text-black uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2
                                    ${winner === 'X' ? 'bg-cyan-400 hover:bg-cyan-300' : winner === 'O' ? 'bg-fuchsia-500 hover:bg-fuchsia-400' : 'bg-gray-200 hover:bg-white'}
                                `}
                            >
                                <RefreshCw className="w-4 h-4" /> Reboot System
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
