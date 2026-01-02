"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Hash } from 'lucide-react';

export default function NumberPuzzle() {
    const router = useRouter();
    const [tiles, setTiles] = useState<number[]>([]);
    const [won, setWon] = useState(false);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Classic 15-Puzzle (4x4)
        // But let's verify if 'fifteen-puzzle' already did this. Yes it did.
        // This is "Digit Cipher" -> Maybe a sequence guessing game? Or equation solver?
        // Let's do simple equation solver.
        // Or "Number Sequence" - Guess next number.
        // Actually, lobby icon is Hash.
        // Let's implement "Make 24" or Simple Math grid.
        // Let's do "Non-Decreasing Sequence" or something.

        // Actually, let's replicate the "15 Puzzle" logic effectively if that's what was intended, 
        // BUT 'fifteen-puzzle' is already implemented.
        // So "Number Puzzle" should be different.
        // Let's do "Sliding Blocks" with Numbers? That's 15 puzzle.

        // Let's do "Arithmetic Blitz". 
        // Generate equation: 12 + ? = 30.

        generateLevel();
    };

    // Arithmetic Blitz Logic
    const [equation, setEquation] = useState("");
    const [answer, setAnswer] = useState(0);
    const [options, setOptions] = useState<number[]>([]);
    const [level, setLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        if (!gameOver) {
            const t = setInterval(() => setTimeLeft(prev => {
                if (prev <= 1) { setGameOver(true); return 0; }
                return prev - 1;
            }), 1000);
            return () => clearInterval(t);
        }
    }, [gameOver]);

    const generateLevel = () => {
        const ops = ['+', '-', '*'];
        const op = ops[Math.floor(Math.random() * (level > 3 ? 3 : 2))]; // No mult early
        const a = Math.floor(Math.random() * (10 * level));
        const b = Math.floor(Math.random() * (10 * level));

        let ans = 0;
        let eq = "";

        if (op === '+') { ans = a + b; eq = `${a} + ${b} = ?`; }
        if (op === '-') { ans = a - b; eq = `${a} - ${b} = ?`; }
        if (op === '*') { ans = a * b; eq = `${a} × ${b} = ?`; }

        setEquation(eq);
        setAnswer(ans);

        // Gen options
        const opts = new Set<number>();
        opts.add(ans);
        while (opts.size < 4) {
            const offset = Math.floor(Math.random() * 10) - 5;
            if (offset !== 0) opts.add(ans + offset);
        }
        setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    };

    const handleGuess = (val: number) => {
        if (gameOver) return;
        if (val === answer) {
            setScore(s => s + 10 + Math.floor(timeLeft / 2));
            setLevel(l => l + 1);
            setTimeLeft(t => Math.min(60, t + 5));
            generateLevel();
        } else {
            setScore(s => Math.max(0, s - 10));
            // Feedback? Shake.
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-emerald-400 mb-8 flex items-center gap-2"><Hash /> DIGIT CIPHER</h1>

            <div className="text-white text-xl mb-4 font-mono flex gap-8">
                <span>LVL: {level}</span>
                <span>SCORE: {score}</span>
                <span className={timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-green-500'}>TIME: {timeLeft}</span>
            </div>

            <div className="text-6xl font-bold text-white mb-12 bg-white/5 px-12 py-8 rounded-2xl border border-white/10">
                {gameOver ? 'CIPHER LOCKED' : equation}
            </div>

            {!gameOver ? (
                <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                    {options.map((opt, i) => (
                        <button
                            key={i}
                            onClick={() => handleGuess(opt)}
                            className="bg-emerald-700 hover:bg-emerald-600 text-white text-3xl font-bold py-8 rounded-xl transition-transform hover:scale-105"
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="text-center">
                    <div className="text-2xl text-gray-400 mb-8">FINAL SCORE: {score}</div>
                    <button
                        onClick={() => { setGameOver(false); setScore(0); setLevel(1); setTimeLeft(60); generateLevel(); }}
                        className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto"
                    >
                        <RefreshCw /> RESTART
                    </button>
                </div>
            )}
        </div>
    );
}
