"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Zap, Play } from 'lucide-react';

export default function ReflexTest() {
    const router = useRouter();
    const [state, setState] = useState<'IDLE' | 'WAITING' | 'READY' | 'CLICKED' | 'TOO_EARLY'>('IDLE');
    const [startTime, setStartTime] = useState(0);
    const [result, setResult] = useState<number | null>(null);
    const [history, setHistory] = useState<number[]>([]);

    const startGame = () => {
        setState('WAITING');
        setResult(null);

        const delay = 1500 + Math.random() * 3000;
        setTimeout(() => {
            setState(curr => {
                if (curr === 'WAITING') {
                    setStartTime(performance.now());
                    return 'READY';
                }
                return curr;
            });
        }, delay);
    };

    const handleClick = () => {
        if (state === 'WAITING') {
            setState('TOO_EARLY');
        } else if (state === 'READY') {
            const time = performance.now() - startTime;
            setResult(Math.floor(time));
            setHistory(prev => [...prev, Math.floor(time)].slice(-5));
            setState('CLICKED');
        }
    };

    const reset = () => {
        setState('IDLE');
        setResult(null);
    };

    return (
        <div
            onMouseDown={handleClick}
            className={`min-h-screen flex flex-col items-center justify-center p-8 select-none transition-colors duration-200 cursor-pointer
                ${state === 'IDLE' ? 'bg-zinc-900' : ''}
                ${state === 'WAITING' ? 'bg-red-900' : ''}
                ${state === 'READY' ? 'bg-green-500' : ''}
                ${state === 'CLICKED' || state === 'TOO_EARLY' ? 'bg-zinc-800' : ''}
            `}
        >
            <button onClick={(e) => { e.stopPropagation(); router.back(); }} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            {state === 'IDLE' && (
                <div className="text-center animate-in fade-in">
                    <Zap size={80} className="text-white mx-auto mb-6" />
                    <h1 className="text-5xl font-black text-white mb-4">REFLEX MATRIX</h1>
                    <p className="text-xl text-gray-400 mb-8">Wait for green. Click fast.</p>
                    <button
                        onClick={(e) => { e.stopPropagation(); startGame(); }}
                        className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto hover:scale-105"
                    >
                        <Play /> INITIALIZE TEST
                    </button>
                    {history.length > 0 && (
                        <div className="mt-8 text-gray-500">
                            Last 5: {history.join('ms, ')}ms
                        </div>
                    )}
                </div>
            )}

            {state === 'WAITING' && (
                <div className="text-center text-red-200 text-3xl font-bold animate-pulse">
                    WAIT FOR SIGNAL...
                </div>
            )}

            {state === 'READY' && (
                <div className="text-center text-white text-6xl font-black">
                    CLICK!
                </div>
            )}

            {state === 'CLICKED' && (
                <div className="text-center">
                    <div className="text-gray-400 mb-2">REACTION TIME</div>
                    <div className="text-8xl font-black text-white mb-8">{result} ms</div>
                    <button
                        onClick={(e) => { e.stopPropagation(); startGame(); }}
                        className="bg-zinc-700 text-white px-8 py-3 rounded-full font-bold hover:bg-zinc-600 mb-4"
                    >
                        TRY AGAIN
                    </button>
                </div>
            )}

            {state === 'TOO_EARLY' && (
                <div className="text-center">
                    <div className="text-8xl font-black text-red-500 mb-4">TOO EARLY</div>
                    <button
                        onClick={(e) => { e.stopPropagation(); startGame(); }}
                        className="bg-zinc-700 text-white px-8 py-3 rounded-full font-bold hover:bg-zinc-600"
                    >
                        RETRY
                    </button>
                </div>
            )}
        </div>
    );
}
