"use client";

import { useState, useEffect } from 'react';
import { BrainCircuit, RefreshCw, Terminal } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function TacticalBriefing() {
    const [briefing, setBriefing] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchBriefing = async () => {
        setIsRefreshing(true);
        try {
            const data = await apiFetch('/api/tactical-intel/detailed-briefing');
            setBriefing(data.briefing);
        } catch (error) {
            console.error("Failed to fetch tactical briefing:", error);
            setBriefing("Tactical Link offline. Ensure Match Telemetry is synchronized.");
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBriefing();
    }, []);

    return (
        <div className="bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2 mb-1">
                        <Terminal size={14} className="text-purple-400" />
                        Commander's Briefing
                    </h2>
                    <p className="text-[9px] font-black text-purple-400 uppercase tracking-widest">Neural Sync Status: Encrypted</p>
                </div>
                <button
                    onClick={fetchBriefing}
                    disabled={isRefreshing}
                    className={`p-2 bg-white/5 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all ${isRefreshing ? 'animate-spin' : ''}`}
                >
                    <RefreshCw size={14} className="text-gray-400" />
                </button>
            </div>

            <div className="relative">
                {loading ? (
                    <div className="space-y-2 py-4">
                        <div className="h-4 bg-white/5 rounded-full w-3/4 animate-pulse" />
                        <div className="h-4 bg-white/5 rounded-full w-1/2 animate-pulse" />
                    </div>
                ) : (
                    <div className="flex gap-6 items-start">
                        <div className="p-4 bg-purple-500/10 rounded-2xl border border-purple-500/20">
                            <BrainCircuit size={28} className="text-purple-400" />
                        </div>
                        <p className="text-sm text-gray-300 leading-relaxed font-mono italic">
                            {briefing}
                        </p>
                    </div>
                )}
            </div>

            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 blur-[100px] -z-10 group-hover:bg-purple-500/10 transition-all" />
        </div>
    );
}
