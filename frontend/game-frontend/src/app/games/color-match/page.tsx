"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Activity } from 'lucide-react';

export default function ColorMatch() {
    const router = useRouter();
    const [targetColor, setTargetColor] = useState("");
    const [options, setOptions] = useState<string[]>([]);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        if (!gameOver) {
            const timer = setInterval(() => {
                setTimeLeft(t => {
                    if (t <= 1) {
                        setGameOver(true);
                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [gameOver]);

    useEffect(() => {
        nextRound();
    }, []);

    const nextRound = () => {
        const r = () => Math.floor(Math.random() * 256);
        const color = () => `rgb(${r()}, ${r()}, ${r()})`;

        const target = color();
        const opts = [target, color(), color(), color()].sort(() => Math.random() - 0.5);

        setTargetColor(target);
        setOptions(opts);
    };

    const handleGuess = (c: string) => {
        if (gameOver) return;
        if (c === targetColor) {
            setScore(s => s + 100 + (timeLeft * 10)); // Time bonus
            setTimeLeft(t => Math.min(30, t + 2)); // Add time
            nextRound();
        } else {
            setScore(s => Math.max(0, s - 50));
            setTimeLeft(t => Math.max(0, t - 5)); // Penalty
        }
    };

    const reset = () => {
        setScore(0);
        setTimeLeft(30);
        setGameOver(false);
        nextRound();
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-white mb-8 flex items-center gap-2"><Activity /> SPECTRUM SYNC</h1>

            <div className="text-2xl font-mono text-white mb-4 flex gap-8">
                <span>SCORE: {score}</span>
                <span className={`${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-green-500'}`}>TIME: {timeLeft}</span>
            </div>

            {/* Target Display */}
            <div
                className="w-48 h-48 rounded-full mb-12 shadow-[0_0_50px_rgba(255,255,255,0.2)]"
                style={{ backgroundColor: targetColor }}
            />

            {/* Options */}
            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                {options.map((c, i) => (
                    <button
                        key={i}
                        onClick={() => handleGuess(c)}
                        className="h-24 rounded-xl hover:scale-105 transition-transform border-2 border-white/10"
                        style={{ backgroundColor: c }}
                    />
                ))}
            </div>

            {gameOver && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50 animate-in zoom-in">
                    <h2 className="text-4xl font-black text-white mb-4">SYNC FAILED</h2>
                    <div className="text-2xl text-gray-400 mb-8">FINAL SCORE: {score}</div>
                    <button onClick={reset} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                        <RefreshCw /> RECALIBRATE
                    </button>
                </div>
            )}
        </div>
    );
}
