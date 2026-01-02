"use client";

import { useRouter } from 'next/navigation';
import { ArrowLeft, Construction } from 'lucide-react';

interface GamePlaceholderProps {
    title: string;
    description: string;
    icon?: any;
}

export default function GamePlaceholder({ title, description }: GamePlaceholderProps) {
    const router = useRouter();

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Effect */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[128px] animate-pulse"></div>
            </div>

            <button
                onClick={() => router.back()}
                className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors z-20"
            >
                <ArrowLeft size={20} />
                Back to Lobby
            </button>

            <div className="glass-panel p-12 max-w-2xl w-full flex flex-col items-center text-center relative z-10 border border-white/10 shadow-2xl">
                <div className="mb-6 p-6 bg-white/5 rounded-full border border-white/10 animate-bounce">
                    <Construction size={64} className="text-yellow-400" />
                </div>

                <h1 className="text-4xl font-bold mb-4 text-gradient">{title}</h1>
                <p className="text-xl text-gray-400 mb-8">{description}</p>

                <div className="px-6 py-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-yellow-300 font-mono text-sm">
                    ⚠️ MODULE UNDER CONSTRUCTION ⚠️
                </div>

                <p className="mt-8 text-sm text-gray-600">
                    Our neural engineers are currently compiling the logic matrix for this simulation.
                    <br />Check back in the next deployment cycle.
                </p>
            </div>
        </div>
    );
}
