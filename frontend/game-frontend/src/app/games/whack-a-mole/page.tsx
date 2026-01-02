"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Bug } from 'lucide-react';

export default function WhackAMole() {
    const router = useRouter();
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [moles, setMoles] = useState<boolean[]>(Array(9).fill(false));
    const [gameActive, setGameActive] = useState(false);

    useEffect(() => {
        let timer: any;
        let moleTimer: any;

        if (gameActive) {
            timer = setInterval(() => {
                setTimeLeft(t => {
                    if (t <= 1) {
                        setGameActive(false);
                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);

            moleTimer = setInterval(() => {
                const idx = Math.floor(Math.random() * 9);
                setMoles(prev => {
                    const next = [...prev];
                    next[idx] = true;
                    setTimeout(() => {
                        setMoles(curr => {
                            const n = [...curr];
                            n[idx] = false;
                            return n;
                        });
                    }, 800);
                    return next;
                });
            }, 600);
        }

        return () => {
            clearInterval(timer);
            clearInterval(moleTimer);
        };
    }, [gameActive]);

    const startGame = () => {
        setScore(0);
        setTimeLeft(30);
        setMoles(Array(9).fill(false));
        setGameActive(true);
    };

    const hit = (i: number) => {
        if (!gameActive || !moles[i]) return;
        setMoles(prev => {
            const next = [...prev];
            next[i] = false;
            return next;
        });
        setScore(s => s + 10);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-emerald-400 mb-8 flex items-center gap-2"><Bug /> MALWARE CRUSHER</h1>

            <div className="text-2xl font-bold text-white mb-4 flex gap-8">
                <span>Score: {score}</span>
                <span>Time: {timeLeft}s</span>
            </div>

            <div className="bg-emerald-900/50 p-8 rounded-xl border border-emerald-500/30">
                <div className="grid grid-cols-3 gap-4">
                    {moles.map((isUp, i) => (
                        <div
                            key={i}
                            onClick={() => hit(i)}
                            className="w-24 h-24 bg-black rounded-lg relative overflow-hidden cursor-crosshair border border-emerald-800"
                        >
                            <div className={`
                                absolute bottom-0 left-0 right-0 bg-emerald-500 transition-all duration-100 flex items-center justify-center
                                ${isUp ? 'h-full' : 'h-0'}
                            `}>
                                {isUp && <Bug size={40} className="text-black animate-pulse" />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {!gameActive && (
                <div className="mt-8 text-center animate-bounce">
                    <button onClick={startGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto hover:scale-105">
                        <RefreshCw /> {timeLeft === 0 ? 'RETRY SCAN' : 'START PURGE'}
                    </button>
                </div>
            )}
        </div>
    );
}
