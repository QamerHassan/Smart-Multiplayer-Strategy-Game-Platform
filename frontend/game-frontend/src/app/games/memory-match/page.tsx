"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Activity } from 'lucide-react';

const SYMBOLS = ['⚡', '💾', '💿', '🔌', '📡', '🔭', '🔬', '🧬'];

export default function MemoryMatch() {
    const router = useRouter();
    const [cards, setCards] = useState<{ id: number, val: string, flipped: boolean, matched: boolean }[]>([]);
    const [flipped, setFlipped] = useState<number[]>([]);
    const [matches, setMatches] = useState(0);
    const [lock, setLock] = useState(false);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Pairs
        const deck = [...SYMBOLS, ...SYMBOLS]
            .sort(() => Math.random() - 0.5)
            .map((val, i) => ({ id: i, val, flipped: false, matched: false }));

        setCards(deck);
        setFlipped([]);
        setMatches(0);
        setLock(false);
    };

    const handleCardClick = (i: number) => {
        if (lock || cards[i].flipped || cards[i].matched) return;

        // Flip
        const newCards = [...cards];
        newCards[i].flipped = true;
        setCards(newCards);

        const newFlipped = [...flipped, i];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setLock(true);
            const [idx1, idx2] = newFlipped;
            if (newCards[idx1].val === newCards[idx2].val) {
                // Match
                newCards[idx1].matched = true;
                newCards[idx2].matched = true;
                setCards(newCards);
                setMatches(m => m + 1);
                setFlipped([]);
                setLock(false);
            } else {
                // No Match
                setTimeout(() => {
                    newCards[idx1].flipped = false;
                    newCards[idx2].flipped = false;
                    setCards([...newCards]); // Force re-render
                    setFlipped([]);
                    setLock(false);
                }, 1000);
            }
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-gray-900 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-bold text-pink-500 mb-8 flex items-center gap-2"><Activity /> SYNAPTIC LINK</h1>

            <div className="grid grid-cols-4 gap-4 max-w-2xl w-full">
                {cards.map((c, i) => (
                    <div
                        key={i}
                        onClick={() => handleCardClick(i)}
                        className={`
                            aspect-square rounded-xl cursor-pointer transition-all duration-500 transform
                            flex items-center justify-center text-4xl shadow-lg relative perspective-1000
                            ${c.flipped || c.matched ? 'rotate-y-180 bg-white' : 'bg-pink-900 hover:bg-pink-800'}
                        `}
                    >
                        {/* Logic simplification: Just show content if flipped */}
                        {(c.flipped || c.matched) ? c.val : <Activity className="text-pink-500/20 w-8 h-8" />}
                    </div>
                ))}
            </div>

            {matches === SYMBOLS.length && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
                    <h2 className="text-5xl font-black text-pink-500 mb-4 animate-pulse">MEMORY SYNCED</h2>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                        <RefreshCw /> Reboot
                    </button>
                </div>
            )}
        </div>
    );
}
