"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Key, RotateCcw, Home, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';


const WORDS = ['CYBER', 'NEONX', 'COREY', 'PULSE', 'GRIDX', 'VOIDX', 'DATAA', 'LIGHT', 'BREAC', 'SHIFT'];
const MAX_ATTEMPTS = 6;
const WORD_LENGTH = 5;

export default function WordBreach() {
    const router = useRouter();
    const [targetWord, setTargetWord] = useState('');
    const [guesses, setGuesses] = useState<string[]>([]);
    const [currentGuess, setCurrentGuess] = useState('');
    const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
    const [message, setMessage] = useState('Enter authorization code.');

    useEffect(() => {
        setTargetWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
    }, []);

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (status !== 'playing') return;

        if (e.key === 'Enter') {
            if (currentGuess.length !== WORD_LENGTH) {
                setMessage('Code length insufficient.');
                return;
            }
            submitGuess();
        } else if (e.key === 'Backspace') {
            setCurrentGuess(prev => prev.slice(0, -1));
        } else if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
            if (currentGuess.length < WORD_LENGTH) {
                setCurrentGuess(prev => (prev + e.key).toUpperCase());
            }
        }
    }, [currentGuess, status]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const submitGuess = () => {
        const newGuesses = [...guesses, currentGuess];
        setGuesses(newGuesses);

        if (currentGuess === targetWord) {
            setStatus('won');
            setMessage('Core Access Granted.');
            reportResult(true);
        } else if (newGuesses.length >= MAX_ATTEMPTS) {
            setStatus('lost');
            setMessage(`Access Denied. Correct Code: ${targetWord}`);
            reportResult(false);
        } else {
            setCurrentGuess('');
            setMessage('Sequence Analysis in progress...');
        }
    };

    const reportResult = async (isVictory: boolean) => {
        try {
            await apiFetch('/api/games/report-result', {
                method: 'POST',
                body: JSON.stringify({
                    gameType: 'WordBreach',
                    isVictory
                })
            });
        } catch (error) {
            console.warn('Failed to report result (quiet):', error);

        }
    };


    const getLetterClass = (letter: string, index: number, guess: string) => {
        if (guess[index] === targetWord[index]) return 'bg-emerald-500/80 border-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]';
        if (targetWord.includes(guess[index])) return 'bg-amber-500/80 border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)]';
        return 'bg-white/5 border-white/10 text-gray-500';
    };

    const resetGame = () => {
        setTargetWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
        setGuesses([]);
        setCurrentGuess('');
        setStatus('playing');
        setMessage('Enter authorization code.');
    };

    return (
        <div className="min-h-screen bg-[#0a0a0c] text-white p-8 font-mono relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />

            <div className="max-w-md mx-auto relative z-10">
                <div className="flex justify-between items-center mb-8">
                    <button onClick={() => router.push('/lobby')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                        <Home className="text-cyan-400" />
                    </button>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-500">
                        WORD BREACH
                    </h1>
                    <div className="w-10" />
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl mb-6">
                    <div className="flex items-center gap-3 mb-6">
                        <ShieldCheck className="text-cyan-400" size={20} />
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Memory Core Decode</span>
                    </div>

                    <div className="grid gap-2 mb-8">
                        {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => {
                            const guess = guesses[i] || (i === guesses.length ? currentGuess : '');
                            return (
                                <div key={i} className="flex gap-2 justify-center">
                                    {Array.from({ length: WORD_LENGTH }).map((_, j) => (
                                        <div
                                            key={j}
                                            className={`w-12 h-12 border-2 rounded-lg flex items-center justify-center text-xl font-bold transition-all duration-500
                                                ${guesses[i] ? getLetterClass(guesses[i][j], j, guesses[i]) : 'bg-white/5 border-white/10'}
                                                ${i === guesses.length && guess[j] ? 'border-cyan-400/50 scale-105' : ''}
                                            `}
                                        >
                                            {guess[j] || ''}
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>

                    <p className={`text-center text-sm font-bold mb-8 h-6 tracking-wide
                        ${status === 'won' ? 'text-emerald-400' : 'text-gray-400'}
                    `}>
                        {message}
                    </p>

                    <button
                        onClick={resetGame}
                        className="w-full flex items-center justify-center gap-2 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors uppercase text-xs font-bold tracking-widest"
                    >
                        <RotateCcw size={16} /> Reinitialize Protocol
                    </button>
                </div>

                {/* Virtual Keyboard hint */}
                <div className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-4">
                    Direct Keyboard Input Enabled // [A-Z] + [ENTER]
                </div>
            </div>
        </div>
    );
}
