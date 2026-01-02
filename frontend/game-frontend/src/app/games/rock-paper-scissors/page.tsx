"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Zap, Hand, Scissors, Square } from 'lucide-react';

const MOVES = [
    { name: 'ROCK', icon: <Square size={40} />, beats: 'SCISSORS' },
    { name: 'PAPER', icon: <Hand size={40} />, beats: 'ROCK' },
    { name: 'SCISSORS', icon: <Scissors size={40} />, beats: 'PAPER' }
];

export default function RockPaperScissors() {
    const router = useRouter();
    const [result, setResult] = useState<string | null>(null);
    const [playerMove, setPlayerMove] = useState<any>(null);
    const [aiMove, setAiMove] = useState<any>(null);
    const [score, setScore] = useState(0);

    const play = (move: any) => {
        const ai = MOVES[Math.floor(Math.random() * 3)];
        setPlayerMove(move);
        setAiMove(ai);

        if (move.name === ai.name) {
            setResult("DRAW");
        } else if (move.beats === ai.name) {
            setResult("VICTORY");
            setScore(s => s + 1);
        } else {
            setResult("DEFEAT");
            setScore(0);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-red-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-red-500 mb-8 flex items-center gap-2"><Zap /> NEURAL CLASH</h1>

            <div className="flex gap-16 mb-12 items-center">
                <div className="text-center">
                    <div className="text-gray-400 text-sm mb-2">YOU</div>
                    <div className={`w-32 h-32 border-4 rounded-xl flex items-center justify-center text-red-400 bg-red-900/20 ${result === 'VICTORY' ? 'border-green-500' : 'border-red-500'}`}>
                        {playerMove ? playerMove.icon : <Zap size={48} className="animate-pulse opacity-50" />}
                    </div>
                </div>

                <div className="text-4xl font-black text-white italic">VS</div>

                <div className="text-center">
                    <div className="text-gray-400 text-sm mb-2">NEURAL AI</div>
                    <div className={`w-32 h-32 border-4 rounded-xl flex items-center justify-center text-red-400 bg-red-900/20 ${result === 'DEFEAT' ? 'border-green-500' : 'border-red-500'}`}>
                        {aiMove ? aiMove.icon : <Zap size={48} className="animate-pulse opacity-50" />}
                    </div>
                </div>
            </div>

            {result && (
                <div className={`text-5xl font-black mb-12 animate-in zoom-in ${result === 'VICTORY' ? 'text-green-500' : result === 'DEFEAT' ? 'text-red-500' : 'text-white'}`}>
                    {result}
                </div>
            )}

            <div className="flex gap-4">
                {MOVES.map(m => (
                    <button
                        key={m.name}
                        onClick={() => play(m)}
                        className="bg-red-600 hover:bg-red-500 text-white p-6 rounded-xl transition-all hover:scale-110 shadow-lg"
                    >
                        {m.icon}
                        <div className="font-bold mt-2 text-sm">{m.name}</div>
                    </button>
                ))}
            </div>

            <div className="mt-12 text-2xl font-bold text-red-400/50">STREAK: {score}</div>
        </div>
    );
}
