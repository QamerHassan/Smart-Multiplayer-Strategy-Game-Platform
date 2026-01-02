"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, BrainCircuit } from 'lucide-react';

const QUESTIONS = [
    { q: "What is the primary language of the Web?", options: ["Java", "Python", "JavaScript", "C++"], a: 2 },
    { q: "Which protocol is used for secure web browsing?", options: ["FTP", "HTTP", "HTTPS", "SMTP"], a: 2 },
    { q: "What does CSS stand for?", options: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"], a: 1 },
    { q: "In binary, what number is 101?", options: ["3", "5", "6", "9"], a: 1 },
    { q: "Which component is the 'brain' of the computer?", options: ["RAM", "GPU", "CPU", "SSD"], a: 2 },
    { q: "What is the complexity of Binary Search?", options: ["O(n)", "O(n^2)", "O(log n)", "O(1)"], a: 2 },
    { q: "Which portal leads to the Nether in Minecraft?", options: ["End Portal", "Obsidian Portal", "Water Portal", "Aether Portal"], a: 1 }, // Fun one
    { q: "Who is known as the father of Computer Science?", options: ["Alan Turing", "Charles Babbage", "Bill Gates", "Steve Jobs"], a: 0 },
];

export default function Trivia() {
    const router = useRouter();
    const [currentQ, setCurrentQ] = useState(0);
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'end'>('playing');
    const [selected, setSelected] = useState<number | null>(null);
    const [result, setResult] = useState<'correct' | 'wrong' | null>(null);

    const handleAnswer = (idx: number) => {
        if (selected !== null) return;
        setSelected(idx);

        const correct = QUESTIONS[currentQ].a === idx;
        if (correct) {
            setScore(s => s + 100);
            setResult('correct');
        } else {
            setResult('wrong');
        }

        setTimeout(() => {
            if (currentQ < QUESTIONS.length - 1) {
                setCurrentQ(c => c + 1);
                setSelected(null);
                setResult(null);
            } else {
                setGameState('end');
            }
        }, 1500);
    };

    const restart = () => {
        setCurrentQ(0);
        setScore(0);
        setGameState('playing');
        setSelected(null);
        setResult(null);
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-slate-900 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-12 flex items-center gap-2"><BrainCircuit /> NEURAL TRIVIA</h1>

            {gameState === 'playing' ? (
                <div className="max-w-2xl w-full">
                    <div className="flex justify-between text-slate-400 mb-4 uppercase tracking-wider text-sm">
                        <span>Question {currentQ + 1} / {QUESTIONS.length}</span>
                        <span>Score: {score}</span>
                    </div>

                    <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl border border-white/5 mb-8 min-h-[160px] flex items-center justify-center text-center">
                        <h2 className="text-2xl text-white font-medium">{QUESTIONS[currentQ].q}</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {QUESTIONS[currentQ].options.map((opt, i) => (
                            <button
                                key={i}
                                onClick={() => handleAnswer(i)}
                                disabled={selected !== null}
                                className={`
                                    p-6 rounded-xl text-lg font-bold transition-all duration-300 transform hover:scale-105 active:scale-95 text-left
                                    ${selected === null ? 'bg-white text-slate-900 hover:bg-blue-50' : ''}
                                    ${selected === i && result === 'correct' ? 'bg-green-500 text-white ring-4 ring-green-300' : ''}
                                    ${selected === i && result === 'wrong' ? 'bg-red-500 text-white ring-4 ring-red-300' : ''}
                                    ${selected !== null && selected !== i && QUESTIONS[currentQ].a === i ? 'bg-green-500/50 text-white' : ''}
                                    ${selected !== null && selected !== i && QUESTIONS[currentQ].a !== i ? 'bg-slate-700 text-slate-500 opacity-50' : ''}
                                `}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="text-center animate-in fade-in zoom-in">
                    <div className="text-6xl font-black text-white mb-4">{score}</div>
                    <div className="text-xl text-slate-400 mb-8 uppercase tracking-widest">Final Score</div>
                    <div className="flex gap-4 justify-center">
                        <button onClick={restart} className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-blue-500 transition-colors">
                            <RefreshCw /> Retry
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
