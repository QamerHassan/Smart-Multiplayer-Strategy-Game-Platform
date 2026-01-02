"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Zap } from 'lucide-react';

const WORDS = [
    "quantum", "neural", "network", "cipher", "protocol", "velocity", "system", "override",
    "binary", "matrix", "legacy", "access", "denied", "uplink", "firewall", "entropy",
    "vector", "signal", "bandwidth", "latency", "module", "kernel", "daemon", "buffer"
];

export default function TypingTest() {
    const router = useRouter();
    const [wordQueue, setWordQueue] = useState<string[]>([]);
    const [currentInput, setCurrentInput] = useState('');
    const [score, setScore] = useState(0);
    const [wpm, setWpm] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (gameState === 'playing') {
            const timer = setInterval(() => {
                setTimeLeft(t => {
                    if (t <= 1) {
                        clearInterval(timer);
                        setGameState('gameover');
                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [gameState]);

    const startGame = () => {
        const queue = Array(50).fill('').map(() => WORDS[Math.floor(Math.random() * WORDS.length)]);
        setWordQueue(queue);
        setScore(0);
        setTimeLeft(60);
        setGameState('playing');
        setCurrentInput('');
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (val.endsWith(' ')) {
            // Check word
            const wordToCheck = val.trim();
            if (wordToCheck === wordQueue[0]) {
                setWordQueue(q => q.slice(1));
                setScore(s => s + 1);
                setCurrentInput('');

                // Calculate WPM
                const minutes = (60 - timeLeft) / 60;
                if (minutes > 0) {
                    setWpm(Math.round((score + 1) / minutes));
                }
            } else {
                setCurrentInput(val); // Keep typing if wrong, or require delete? standard is strict but let's clear on space for speed
                setCurrentInput(''); // Hard mode: clear on error? Or just standard typing test behavior
                // Let's implement standard: space submits
            }
        } else {
            setCurrentInput(val);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-gray-400 hover:text-white">
                <ArrowLeft />
            </button>

            <div className="max-w-2xl w-full">
                <h1 className="text-4xl font-bold text-center mb-12 text-gradient">INPUT VELOCITY</h1>

                {gameState === 'start' && (
                    <div className="text-center">
                        <div className="text-gray-400 mb-8">Test your neural link speed. Type the words as they appear.</div>
                        <button onClick={startGame} className="bg-primary px-12 py-4 rounded-full text-xl font-bold text-white hover:scale-105 transition-transform">
                            Initialize Link
                        </button>
                    </div>
                )}

                {gameState === 'playing' && (
                    <div className="flex flex-col items-center gap-8">
                        <div className="flex justify-between w-full text-2xl font-mono text-primary">
                            <div>Score: {score}</div>
                            <div>{timeLeft}s</div>
                        </div>

                        <div className="w-full bg-gray-900/50 p-8 rounded-2xl border border-white/10 min-h-[200px] flex flex-wrap content-start gap-4 text-2xl font-mono">
                            <span className="text-green-500 border-b-2 border-green-500">{wordQueue[0]}</span>
                            {wordQueue.slice(1, 10).map((w, i) => (
                                <span key={i} className="text-gray-500 blur-[0.5px]">{w}</span>
                            ))}
                        </div>

                        <input
                            ref={inputRef}
                            value={currentInput}
                            onChange={handleInput}
                            className="w-full bg-transparent border-b-4 border-primary text-4xl text-center py-4 focus:outline-none text-white font-mono"
                            placeholder="TYPE HERE..."
                            autoFocus
                        />
                    </div>
                )}

                {gameState === 'gameover' && (
                    <div className="text-center bg-gray-900/80 p-12 rounded-2xl border border-white/10 animate-in fade-in zoom-in">
                        <div className="text-gray-500 uppercase tracking-widest mb-4">Link Terminated</div>
                        <div className="text-6xl font-black text-white mb-2">{score}</div>
                        <div className="text-xl text-primary mb-8 font-mono">WORDS PER MINUTE: {score}</div>

                        <div className="flex justify-center gap-4">
                            <button onClick={startGame} className="flex items-center gap-2 px-8 py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200">
                                <RefreshCw size={20} /> Retry
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
