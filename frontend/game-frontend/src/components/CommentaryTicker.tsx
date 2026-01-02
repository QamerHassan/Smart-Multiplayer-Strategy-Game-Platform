"use client";

import { useState, useEffect } from 'react';
import { Mic2, Zap } from 'lucide-react';

interface CommentaryTickerProps {
    message: string;
}

export default function CommentaryTicker({ message }: CommentaryTickerProps) {
    const [visible, setVisible] = useState(false);
    const [displayText, setDisplayText] = useState("");

    useEffect(() => {
        if (message) {
            setVisible(true);
            setDisplayText("");

            // Typewriter effect
            let i = 0;
            const interval = setInterval(() => {
                setDisplayText(message.slice(0, i));
                i++;
                if (i > message.length) {
                    clearInterval(interval);
                    // Hide after 8 seconds
                    setTimeout(() => setVisible(false), 8000);
                }
            }, 30);

            return () => clearInterval(interval);
        }
    }, [message]);

    if (!visible) return null;

    return (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[40] w-full max-w-2xl px-4 animate-in slide-in-from-top-10 fade-in duration-500">
            <div className="bg-black/60 backdrop-blur-md border border-indigo-500/30 rounded-full py-2 px-6 shadow-[0_0_20px_rgba(79,70,229,0.2)] flex items-center gap-4 group">
                {/* AI Badge */}
                <div className="flex items-center gap-2 bg-indigo-600/20 px-3 py-1 rounded-full border border-indigo-500/50">
                    <Mic2 size={14} className="text-indigo-400 group-hover:animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-tighter text-indigo-300">LIVE FEED</span>
                </div>

                {/* Text Content */}
                <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-gray-100 whitespace-nowrap overflow-hidden italic tracking-tight">
                        {displayText}
                        <span className="inline-block w-1.5 h-4 bg-indigo-500 ml-1 animate-pulse" />
                    </p>
                </div>

                {/* Glitch Effect Line */}
                <div className="absolute bottom-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50 shadow-[0_0_10px_#4f46e5]" />
            </div>

            {/* Subtle glow behind */}
            <div className="absolute inset-0 bg-indigo-500/5 blur-3xl -z-10" />
        </div>
    );
}
