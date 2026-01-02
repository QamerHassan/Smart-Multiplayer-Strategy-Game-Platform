"use client";

import { useEffect, useState } from 'react';
import { ArrowLeft, Zap, Shield, Target, Lock, Unlock, Trophy, Star, ChevronRight, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

interface BattlePassTier {
    id: string;
    level: number;
    requiredXp: number;
    rewardTitle: string;
    rewardIcon: string;
    rewardCredits: number;
    isPremium: boolean;
    unlockableSkinId?: string;
}

interface Progress {
    level: number;
    experience: number;
    nextLevelXp: number;
    currentLevelProgress: number;
}

export default function BattlePassPage() {
    const [tiers, setTiers] = useState<BattlePassTier[]>([]);
    const [progress, setProgress] = useState<Progress | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [tiersData, progressData] = await Promise.all([
                    apiFetch('/api/battle-pass/tiers'),
                    apiFetch('/api/battle-pass/progress')
                ]);
                setTiers(tiersData);
                setProgress(progressData);
            } catch (error) {
                console.error("Failed to fetch Battle Pass telemetry:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'Zap': return <Zap className="text-yellow-400" size={20} />;
            case 'Shield': return <Shield className="text-blue-400" size={20} />;
            case 'Target': return <Target className="text-red-400" size={20} />;
            case 'Trophy': return <Trophy className="text-orange-400" size={20} />;
            default: return <Star className="text-white" size={20} />;
        }
    };

    if (loading) return <div className="min-h-screen bg-[#020205] flex items-center justify-center font-mono text-blue-500 animate-pulse">SYNCHRONIZING BATTLE PASS NEXUS...</div>;

    return (
        <div className="min-h-screen bg-[#020205] text-white p-8 font-sans">
            {/* Background Effects */}
            <div className="fixed top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

            {/* Header */}
            <div className="max-w-6xl mx-auto mb-12 flex justify-between items-end relative z-10">
                <div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors mb-4 group"
                    >
                        <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                        Command Dashboard
                    </button>
                    <h1 className="text-6xl font-black uppercase tracking-tighter italic bg-gradient-to-r from-white via-cyan-400 to-blue-600 bg-clip-text text-transparent">
                        Nebular Uprising
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400 mt-2 flex items-center gap-2">
                        Season 1 Battle Pass • 54 Days Remaining
                    </p>
                </div>

                <div className="bg-white/[0.03] border border-white/10 p-6 rounded-[2rem] min-w-[300px] backdrop-blur-xl">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Current Level</span>
                        <span className="text-2xl font-black italic text-cyan-400">{progress?.level}</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-2">
                        <div
                            className="h-full bg-gradient-to-r from-cyan-600 to-blue-400 transition-all duration-1000"
                            style={{ width: `${(progress?.currentLevelProgress! / 1000) * 100}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gray-600">
                        <span>{progress?.experience} XP</span>
                        <span>Next Level: {progress?.nextLevelXp} XP</span>
                    </div>
                </div>
            </div>

            {/* Reward Track */}
            <div className="max-w-6xl mx-auto relative z-10 h-[500px] overflow-x-auto overflow-y-hidden no-scrollbar flex items-center px-12 gap-6 bg-white/[0.01] border border-white/5 rounded-[3rem]">
                {/* Visual Progress Line */}
                <div className="absolute top-1/2 left-0 w-full h-[2px] bg-white/5 -z-10" />

                {tiers.length === 0 && (
                    <div className="w-full text-center py-20">
                        <Star className="mx-auto text-gray-800 mb-4 animate-pulse" size={48} />
                        <p className="text-sm font-black uppercase tracking-widest text-gray-600 italic">No rewards available in this sector yet.</p>
                    </div>
                )}

                {tiers.map((tier) => (
                    <div key={tier.id} className="relative flex flex-col items-center group shrink-0 w-52">
                        {/* Level Indicator */}
                        <div className={`
                            w-14 h-14 rounded-full flex items-center justify-center mb-8 border-4 transition-all duration-500
                            ${(progress?.level || 0) >= tier.level ? 'bg-cyan-500 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.5)]' : 'bg-black border-white/10 group-hover:border-white/30'}
                        `}>
                            <span className={`text-sm font-black ${(progress?.level || 0) >= tier.level ? 'text-white' : 'text-gray-500'}`}>{tier.level}</span>
                        </div>

                        {/* Reward Card */}
                        <div className={`
                            p-6 rounded-[2rem] w-full text-center transition-all duration-500 border relative
                            ${(progress?.level || 0) >= tier.level ? 'bg-white/[0.05] border-cyan-500/30' : 'bg-white/[0.02] border-white/5 group-hover:border-white/10 grayscale'}
                        `}>
                            <div className="mb-4 flex justify-center">{getIcon(tier.rewardIcon)}</div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-white mb-2 h-8 flex items-center justify-center">{tier.rewardTitle}</h4>
                            <div className="text-[9px] font-black text-cyan-400/60 uppercase tracking-widest">{tier.rewardCredits} Credits</div>

                            {(progress?.level || 0) < tier.level && (
                                <div className="absolute top-2 right-2 p-2 rounded-lg bg-black/40 text-gray-600">
                                    <Lock size={12} />
                                </div>
                            )}
                            {(progress?.level || 0) >= tier.level && (
                                <div className="absolute top-2 right-2 p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                                    <Unlock size={12} />
                                </div>
                            )}

                            {tier.isPremium && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-orange-400 to-yellow-600 rounded-full text-[7px] font-black uppercase tracking-widest flex items-center gap-1 shadow-lg">
                                    <Crown size={8} /> Elite Pass
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer / CTA */}
            <div className="max-w-6xl mx-auto mt-12 grid grid-cols-3 gap-8 relative z-10">
                <div className="col-span-2 p-10 bg-gradient-to-r from-blue-600/20 to-cyan-400/20 border border-cyan-500/30 rounded-[3rem] flex items-center justify-between group">
                    <div>
                        <h3 className="text-3xl font-black uppercase tracking-tighter italic mb-2">Upgrade to Elite Pass</h3>
                        <p className="text-xs font-medium text-cyan-400/80 uppercase tracking-widest">Gain access to exclusive Chromium trails & legendary skins.</p>
                    </div>
                    <button className="px-8 py-4 bg-white text-black rounded-xl font-black uppercase tracking-widest hover:scale-110 active:scale-95 transition-all shadow-2xl shadow-white/20">
                        Unlock Now
                    </button>
                </div>

                <div className="p-10 bg-white/[0.03] border border-white/10 rounded-[3rem] flex flex-col justify-center">
                    <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4 flex items-center gap-2 italic">
                        <Zap size={14} fill="currentColor" /> Earn XP Per Match
                    </div>
                    <p className="text-[11px] leading-relaxed text-gray-400 font-medium">Data confirms that winning matches in Nebula sectors yields 300% more experience telemetry than defeats.</p>
                </div>
            </div>

            <style jsx>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}
