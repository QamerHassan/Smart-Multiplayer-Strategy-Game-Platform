"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Search, CheckCircle } from 'lucide-react';

export default function SpotDifference() {
    const router = useRouter();
    const [found, setFound] = useState<number[]>([]);
    const [gameOver, setGameOver] = useState(false);

    // Mock Differences coordinates (percentage based relative to image)
    // Using a CSS-only visual trick: Two nearly identical SVG patterns
    // Differences:
    // 1. Circle color (Left Top)
    // 2. Square rotation (Right Top)
    // 3. Triangle presence (Left Bot)
    // 4. Line Width (Right Bot)
    // 5. Center Icon size (Center)

    // Simplification: We will draw two "Canvases" (divs) with absolute icons.
    // One has tweaks.

    const diffs = [
        { id: 1, x: 20, y: 20, r: 10, label: "Top Left Circle Color" },
        { id: 2, x: 80, y: 20, r: 10, label: "Top Right Square" },
        { id: 3, x: 20, y: 80, r: 10, label: "Bottom Left Missing" },
        { id: 4, x: 80, y: 80, r: 10, label: "Bottom Right Line" },
        { id: 5, x: 50, y: 50, r: 10, label: "Center Size" },
    ];

    const handleClick = (e: React.MouseEvent<HTMLDivElement>, isRight: boolean) => {
        if (gameOver) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        // Check proximity
        const hit = diffs.find(d => Math.abs(d.x - x) < 10 && Math.abs(d.y - y) < 10);

        if (hit && !found.includes(hit.id)) {
            const newFound = [...found, hit.id];
            setFound(newFound);
            if (newFound.length === diffs.length) setGameOver(true);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-yellow-500 mb-8 flex items-center gap-2"><Search /> ANOMALY DETECT</h1>

            <div className="text-xl text-gray-400 mb-8">FOUND: {found.length} / {diffs.length}</div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Original */}
                <div className="relative w-[300px] h-[300px] bg-zinc-800 rounded-xl overflow-hidden border-4 border-zinc-700">
                    <div className="absolute top-2 left-2 text-xs text-white/20">REFERENCE</div>
                    {/* Content */}
                    <div className="absolute top-[20%] left-[20%] w-8 h-8 rounded-full bg-blue-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute top-[20%] left-[80%] w-8 h-8 bg-green-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute top-[80%] left-[20%] w-0 h-0 border-l-[15px] border-r-[15px] border-b-[26px] border-l-transparent border-r-transparent border-b-red-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute top-[80%] left-[80%] w-16 h-2 bg-purple-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute top-[50%] left-[50%] w-12 h-12 bg-white rounded flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 font-bold text-black">A</div>

                    {/* Markers for found */}
                    {found.map(id => {
                        const d = diffs.find(d => d.id === id);
                        return d ? (
                            <div key={id} className="absolute w-12 h-12 border-2 border-green-400 rounded-full animate-ping" style={{ left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)' }} />
                        ) : null;
                    })}
                </div>

                {/* Altered */}
                <div
                    onClick={(e) => handleClick(e, true)}
                    className="relative w-[300px] h-[300px] bg-zinc-800 rounded-xl overflow-hidden border-4 border-yellow-800 cursor-crosshair hover:border-yellow-500 transition-colors"
                >
                    <div className="absolute top-2 right-2 text-xs text-yellow-500/50">ANOMALY</div>
                    {/* Content Altered */}
                    <div className="absolute top-[20%] left-[20%] w-8 h-8 rounded-full bg-cyan-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute top-[20%] left-[80%] w-8 h-8 bg-green-500 transform -translate-x-1/2 -translate-y-1/2 rotate-45"></div>
                    {/* Missing triangle */}

                    <div className="absolute top-[80%] left-[80%] w-16 h-4 bg-purple-500 transform -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute top-[50%] left-[50%] w-8 h-8 bg-white rounded flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 font-bold text-black">A</div>

                    {/* Click feedback Markers */}
                    {found.map(id => {
                        const d = diffs.find(d => d.id === id);
                        return d ? (
                            <div key={id} className="absolute w-12 h-12 border-4 border-green-500 rounded-full" style={{ left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)' }}>
                                <CheckCircle className="absolute -right-4 -bottom-4 text-green-500 bg-black rounded-full" size={20} />
                            </div>
                        ) : null;
                    })}
                </div>
            </div>

            {gameOver && (
                <div className="mt-8 text-center animate-bounce">
                    <h2 className="text-4xl font-black text-green-500 mb-4">ANOMALIES RESOLVED</h2>
                    <button
                        onClick={() => { setFound([]); setGameOver(false); }}
                        className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto"
                    >
                        <RefreshCw /> REBOOT SIMULATION
                    </button>
                </div>
            )}
        </div>
    );
}
