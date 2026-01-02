"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Activity } from 'lucide-react';

const COLORS = ['green', 'red', 'yellow', 'blue'];

export default function SimonSays() {
    const router = useRouter();
    const [sequence, setSequence] = useState<number[]>([]);
    const [playerSeq, setPlayerSeq] = useState<number[]>([]);
    const [visual, setVisual] = useState<number | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [message, setMessage] = useState("PRESS START");

    const startGame = () => {
        setSequence([]);
        setPlayerSeq([]);
        setScore(0);
        setIsPlaying(true);
        setMessage("WATCH SEQUENCE");
        addToSequence([]);
    };

    const addToSequence = (currentSeq: number[]) => {
        const next = Math.floor(Math.random() * 4);
        const newSeq = [...currentSeq, next];
        setSequence(newSeq);
        setPlayerSeq([]);
        playSequence(newSeq);
    };

    const playSequence = async (seq: number[]) => {
        setMessage("WATCH...");
        for (let i = 0; i < seq.length; i++) {
            await new Promise(r => setTimeout(r, 500));
            setVisual(seq[i]);
            await new Promise(r => setTimeout(r, 500));
            setVisual(null);
        }
        setMessage("REPEAT");
    };

    const handleColorClick = (idx: number) => {
        if (!isPlaying || visual !== null) return;

        // Visual tap
        setVisual(idx);
        setTimeout(() => setVisual(null), 200);

        const expected = sequence[playerSeq.length];
        if (idx !== expected) {
            setMessage(`GAME OVER! SCORE: ${score}`);
            setIsPlaying(false);
            return;
        }

        const newPlayerSeq = [...playerSeq, idx];
        setPlayerSeq(newPlayerSeq);

        if (newPlayerSeq.length === sequence.length) {
            setScore(s => s + 1);
            setMessage("GREAT! NEXT LEVEL...");
            setTimeout(() => addToSequence(sequence), 1000);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-rose-500 mb-8 flex items-center gap-2"><Activity /> SEQUENCE BREACH</h1>

            <div className="mb-8 text-2xl font-mono text-white animate-pulse">{message}</div>

            <div className="grid grid-cols-2 gap-4 w-64 h-64 md:w-96 md:h-96 relative">
                {/* Green */}
                <div
                    onClick={() => handleColorClick(0)}
                    className={`bg-green-600 rounded-tl-full cursor-pointer transition-all duration-100 ${visual === 0 ? 'bg-green-300 brightness-150 scale-105' : 'hover:bg-green-500'}`}
                />
                {/* Red */}
                <div
                    onClick={() => handleColorClick(1)}
                    className={`bg-red-600 rounded-tr-full cursor-pointer transition-all duration-100 ${visual === 1 ? 'bg-red-300 brightness-150 scale-105' : 'hover:bg-red-500'}`}
                />
                {/* Yellow */}
                <div
                    onClick={() => handleColorClick(2)}
                    className={`bg-yellow-500 rounded-bl-full cursor-pointer transition-all duration-100 ${visual === 2 ? 'bg-yellow-200 brightness-150 scale-105' : 'hover:bg-yellow-400'}`}
                />
                {/* Blue */}
                <div
                    onClick={() => handleColorClick(3)}
                    className={`bg-blue-600 rounded-br-full cursor-pointer transition-all duration-100 ${visual === 3 ? 'bg-blue-300 brightness-150 scale-105' : 'hover:bg-blue-500'}`}
                />

                <div className="absolute inset-0 m-auto w-24 h-24 bg-zinc-950 rounded-full flex items-center justify-center border-4 border-zinc-800">
                    {!isPlaying ? (
                        <button onClick={startGame} className="text-white font-bold flex flex-col items-center">
                            <Play size={24} /> START
                        </button>
                    ) : (
                        <div className="text-2xl font-bold text-white">{score}</div>
                    )}
                </div>
            </div>
        </div>
    );
}
