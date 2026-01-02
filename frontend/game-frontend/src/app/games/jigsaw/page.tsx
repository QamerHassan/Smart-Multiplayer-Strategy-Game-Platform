"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Box } from 'lucide-react';

export default function Jigsaw() {
    const router = useRouter();
    const [pieces, setPieces] = useState<any[]>([]);
    const [selected, setSelected] = useState<number | null>(null);
    const [won, setWon] = useState(false);

    // 3x3 Grid
    const ROWS = 3;
    const COLS = 3;

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Generate pieces
        let p = [];
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                p.push({
                    id: r * COLS + c,
                    correctR: r,
                    correctC: c,
                    currentPos: r * COLS + c // Initially solved
                });
            }
        }
        // Shuffle positions
        // Actually, let's select random swaps
        for (let i = 0; i < 20; i++) {
            const a = Math.floor(Math.random() * 9);
            const b = Math.floor(Math.random() * 9);
            const temp = p[a].currentPos;
            p[a].currentPos = p[b].currentPos;
            p[b].currentPos = temp;
        }

        setPieces(p);
        setWon(false);
        setSelected(null);
    };

    const handlePieceClick = (idx: number) => {
        if (won) return;

        if (selected === null) {
            setSelected(idx);
        } else {
            // Swap
            const newPieces = [...pieces];
            const posA = newPieces[selected].currentPos;
            const posB = newPieces[idx].currentPos;

            newPieces[selected].currentPos = posB;
            newPieces[idx].currentPos = posA;

            setPieces(newPieces);
            setSelected(null);
            checkWin(newPieces);
        }
    };

    const checkWin = (p: any[]) => {
        const isWin = p.every(piece => piece.currentPos === piece.id);
        if (isWin) setWon(true);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-blue-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-blue-400 mb-8 flex items-center gap-2"><Box /> FRAGMENT ASSEMBLY</h1>

            <div className="grid grid-cols-3 gap-1 bg-black p-2 rounded shadow-2xl">
                {Array.from({ length: 9 }).map((_, pos) => {
                    // Find piece at this position
                    const piece = pieces.find(p => p.currentPos === pos);
                    if (!piece) return <div key={pos} className="w-24 h-24 bg-gray-800"></div>;

                    // Determine piece content (Gradient section)
                    const r = piece.correctR;
                    const c = piece.correctC;
                    const brightness = 100 - ((r + c) * 10);

                    const isSelected = selected !== null && pieces[selected].currentPos === pos;

                    return (
                        <div
                            key={pos}
                            onClick={() => handlePieceClick(pieces.findIndex(p => p.id === piece.id))}
                            className={`
                                w-24 h-24 flex items-center justify-center text-white font-bold text-2xl cursor-pointer transition-all hover:opacity-80
                                ${isSelected ? 'ring-4 ring-white z-10 scale-105' : ''}
                            `}
                            style={{
                                background: `linear-gradient(135deg, hsl(200, 70%, ${brightness}%), hsl(220, 70%, ${brightness}%))`
                            }}
                        >
                            {/* Visual texture */}
                            {piece.id + 1}
                        </div>
                    );
                })}
            </div>

            {won && (
                <div className="mt-8 text-center animate-bounce">
                    <h2 className="text-4xl font-black text-white mb-4">RECONSTRUCTION COMPLETE</h2>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto">
                        <RefreshCw /> SCRAMBLE NEW
                    </button>
                </div>
            )}
        </div>
    );
}
