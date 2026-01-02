"use client";

import { useEffect, useState } from 'react';
import { Sparkles, Terminal } from 'lucide-react';

interface LoadingScreenProps {
    message?: string;
}

export default function LoadingScreen({ message = "SYNCING WITH NEURAL GRID..." }: LoadingScreenProps) {
    const [progress, setProgress] = useState(0);
    const [tipIndex, setTipIndex] = useState(0);

    const tips = [
        "ADVISOR: Expand rapidly to neutral nodes early on.",
        "ADVISOR: Fortify your front-line nodes with Tech upgrades.",
        "ADVISOR: Multiple fleets can be sent simultaneously.",
        "ADVISOR: Watch for flanking maneuvers from the AI.",
        "ADVISOR: Research 'Neural Shielding' to reduce attack impact."
    ];

    useEffect(() => {
        setTipIndex(Math.floor(Math.random() * tips.length));
        const interval = setInterval(() => {
            setProgress(prev => (prev >= 100 ? 100 : prev + Math.random() * 15));
        }, 300);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[100] bg-[#050510] flex flex-col items-center justify-center p-6 text-blue-400 font-mono">
            {/* Background Grid */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '40px 40px' }}
            />

            <div className="relative max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
                {/* Logo/Icon Area */}
                <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 relative">
                        <Sparkles className="text-blue-400 animate-pulse" size={40} />
                        <div className="absolute inset-0 bg-blue-500/5 blur-xl animate-pulse" />
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-[0.3em] text-center text-white drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
                        Establishing Link
                    </h2>
                </div>

                {/* Loading Bar Container */}
                <div className="space-y-4">
                    <div className="h-2 w-full bg-blue-900/30 rounded-full border border-blue-500/20 overflow-hidden relative">
                        <div
                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300 ease-out shadow-[0_0_15px_rgba(34,197,94,0.5)]"
                            style={{ width: `${progress}%` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
                    </div>
                    <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-black">
                        <span className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                            {message}
                        </span>
                        <span>{Math.floor(progress)}%</span>
                    </div>
                </div>

                {/* Tactical Tip Area */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 relative group">
                    <div className="absolute -top-2 left-4 px-2 bg-[#050510] text-[9px] text-gray-500 uppercase flex items-center gap-1">
                        <Terminal size={10} />
                        Tactical Intel
                    </div>
                    <p className="text-xs text-blue-200/70 leading-relaxed italic">
                        "{tips[tipIndex]}"
                    </p>
                </div>
            </div>

            <style jsx>{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
                .animate-shimmer {
                    animation: shimmer 2s infinite;
                }
            `}</style>
        </div>
    );
}
