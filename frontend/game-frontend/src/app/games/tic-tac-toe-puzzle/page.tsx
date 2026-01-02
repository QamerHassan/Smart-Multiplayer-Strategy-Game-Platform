"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Cpu, RotateCcw, Home, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';


const PUZZLES = [
    {
        board: ['X', 'O', '', 'X', '', '', '', 'O', ''],
        winningMove: 6,
        description: 'Secure the vertical link.'
    },
    {
        board: ['X', 'X', '', 'O', 'O', '', '', '', ''],
        winningMove: 2,
        description: 'Intercept the horizontal sequence.'
    },
    {
        board: ['O', 'X', 'O', '', 'X', '', 'X', 'O', ''],
        winningMove: 8,
        description: 'Complete the diagonal override.'
    },
    {
        board: ['', 'O', 'X', '', 'O', 'X', '', '', ''],
        winningMove: 8,
        description: 'Vertical synchronization required.'
    },
    {
        board: ['X', 'O', 'O', '', 'X', '', '', '', ''],
        winningMove: 8,
        description: 'Deep core diagonal breach.'
    }
];

export default function TicTacToePuzzle() {
    const router = useRouter();
    const [currentPuzzle, setCurrentPuzzle] = useState(0);
    const [board, setBoard] = useState([...PUZZLES[0].board]);
    const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
    const [message, setMessage] = useState(PUZZLES[0].description);

    const handleMove = (index: number) => {
        if (status !== 'playing' || board[index] !== '') return;

        const newBoard = [...board];
        newBoard[index] = 'X';
        setBoard(newBoard);

        if (index === PUZZLES[currentPuzzle].winningMove) {
            setStatus('won');
            setMessage('Breach Successful. System Access Granted.');
            reportResult(true);
        } else {
            setStatus('lost');
            setMessage('Sequence Failure. Security Lock Engaged.');
            reportResult(false);
        }
    };

    const reportResult = async (isVictory: boolean) => {
        try {
            await apiFetch('/api/games/report-result', {
                method: 'POST',
                body: JSON.stringify({
                    gameType: 'TicTacToePuzzle',
                    isVictory
                })
            });
        } catch (error) {
            console.warn('Failed to report result (quiet):', error);

        }
    };


    const nextPuzzle = () => {
        const next = (currentPuzzle + 1) % PUZZLES.length;
        setCurrentPuzzle(next);
        setBoard([...PUZZLES[next].board]);
        setStatus('playing');
        setMessage(PUZZLES[next].description);
    };

    const resetPuzzle = () => {
        setBoard([...PUZZLES[currentPuzzle].board]);
        setStatus('playing');
        setMessage(PUZZLES[currentPuzzle].description);
    };

    return (
        <div className="min-h-screen bg-[#0a0a0c] text-white p-8 font-mono relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,255,0.1),transparent_70%)]" />

            <div className="max-w-md mx-auto relative z-10">
                <div className="flex justify-between items-center mb-8">
                    <button onClick={() => router.push('/lobby')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                        <Home className="text-cyan-400" />
                    </button>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                        LOGIC BREACH: X-O
                    </h1>
                    <div className="w-10" />
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl mb-6">
                    <div className="flex items-center gap-3 mb-4 text-cyan-400">
                        <Cpu size={20} />
                        <span className="text-sm font-bold uppercase tracking-widest">Puzzle {currentPuzzle + 1} / {PUZZLES.length}</span>
                    </div>

                    <p className="text-gray-400 text-sm mb-6 h-10">{message}</p>

                    <div className="grid grid-cols-3 gap-3">
                        {board.map((cell, i) => (
                            <button
                                key={i}
                                onClick={() => handleMove(i)}
                                disabled={status !== 'playing' || cell !== ''}
                                className={`h-24 rounded-xl flex items-center justify-center text-3xl font-bold transition-all
                                    ${cell === '' && status === 'playing' ? 'bg-white/5 border border-white/10 hover:border-cyan-400/50 hover:bg-white/10' : 'bg-white/10 border border-white/20'}
                                    ${cell === 'X' ? 'text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]' : cell === 'O' ? 'text-rose-400' : ''}
                                `}
                            >
                                {cell}
                            </button>
                        ))}
                    </div>

                    {status !== 'playing' && (
                        <div className={`mt-8 p-4 rounded-xl border flex items-center gap-3
                            ${status === 'won' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-rose-500/10 border-rose-500/50 text-rose-400'}
                        `}>
                            {status === 'won' ? <CheckCircle2 /> : <AlertCircle />}
                            <span className="font-bold">{status === 'won' ? 'BREACH COMPLETE' : 'ACCESS DENIED'}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 mt-8">
                        <button
                            onClick={resetPuzzle}
                            className="flex items-center justify-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                        >
                            <RotateCcw size={18} /> RESET
                        </button>
                        <button
                            onClick={nextPuzzle}
                            className="p-3 bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition-colors font-bold"
                        >
                            NEXT PUZZLE
                        </button>
                    </div>
                </div>

                <div className="text-center text-[10px] text-gray-500 uppercase tracking-widest">
                    Quantum Encryption Series // Terminal 0xA4
                </div>
            </div>
        </div>
    );
}
