"use client";

import { useEffect, useState } from 'react';
import { Trophy, Shield, Zap, Target, ArrowLeft, Star, Crown, Medal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

interface LeaderboardEntry {
    rank: number;
    username: string;
    totalWins: number;
    totalMatches: number;
    level: number;
    mmr: number;
    rankTier: string;
    avatarUrl: string;
}

export default function LeaderboardPage() {
    const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const data = await apiFetch('/api/leaderboard');
                setLeaders(data);
            } catch (error) {
                console.error("Failed to fetch leaderboard:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getTierColor = (tier: string) => {
        switch (tier) {
            case 'Bronze': return 'text-orange-400';
            case 'Silver': return 'text-gray-300';
            case 'Gold': return 'text-yellow-400';
            case 'Platinum': return 'text-cyan-400';
            case 'Diamond': return 'text-purple-400';
            case 'Master': return 'text-red-500';
            default: return 'text-blue-400';
        }
    };

    const getRankIcon = (rank: number) => {
        if (rank === 1) return <Crown className="text-yellow-400" size={20} />;
        if (rank === 2) return <Medal className="text-gray-300" size={18} />;
        if (rank === 3) return <Medal className="text-orange-400" size={18} />;
        return <span className="text-gray-500 text-xs font-mono">{rank}</span>;
    };

    return (
        <div className="min-h-screen bg-[#020205] text-white p-8 font-sans selection:bg-blue-500/30">
            {/* Background Glows */}
            <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

            {/* Header */}
            <div className="max-w-5xl mx-auto mb-12 flex justify-between items-end relative z-10">
                <div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors mb-4 group"
                    >
                        <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                        Executive Dashboard
                    </button>
                    <h1 className="text-5xl font-black uppercase tracking-tighter italic bg-gradient-to-r from-white via-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Global High-Scores
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mt-2 flex items-center gap-2">
                        <Zap size={12} fill="currentColor" />
                        Season 1: Nebula Uprising • Live Terminals
                    </p>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-black text-white/90">TOP 100</div>
                    <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Global Ranking Matrix</div>
                </div>
            </div>

            {/* Top 3 Podium Cards */}
            {!loading && leaders.length >= 3 && (
                <div className="max-w-5xl mx-auto grid grid-cols-3 gap-6 mb-12 relative z-10">
                    {[leaders[1], leaders[0], leaders[2]].map((player, idx) => (
                        <div
                            key={player.username}
                            className={`
                                relative p-[1px] rounded-[2.5rem] overflow-hidden group transition-all hover:scale-[1.02]
                                ${idx === 1 ? 'bg-gradient-to-br from-yellow-400 via-white to-yellow-600 -translate-y-4 scale-105' : 'bg-white/10'}
                            `}
                        >
                            <div className="bg-[#050510] rounded-[2.45rem] p-8 h-full flex flex-col items-center">
                                <div className="relative mb-6">
                                    <div className={`w-24 h-24 rounded-full p-[2px] ${idx === 1 ? 'bg-yellow-400' : 'bg-blue-500/50'}`}>
                                        <div className="w-full h-full rounded-full bg-black overflow-hidden border-4 border-black">
                                            <img src={player.avatarUrl || DEFAULT_AVATAR} alt="Avatar" className="w-full h-full object-cover" />
                                        </div>
                                    </div>
                                    <div className={`absolute -top-4 left-1/2 -translate-x-1/2 p-2 rounded-xl backdrop-blur-xl border border-white/10 shadow-2xl ${idx === 1 ? 'bg-yellow-400 text-black' : 'bg-blue-500 text-white'}`}>
                                        {idx === 0 ? <Medal size={16} /> : idx === 1 ? <Crown size={16} /> : <Medal size={16} />}
                                    </div>
                                </div>

                                <h2 className="text-xl font-black uppercase tracking-tight text-center truncate w-full">{player.username}</h2>
                                <p className={`text-[10px] font-black uppercase tracking-widest mb-4 ${getTierColor(player.rankTier)}`}>{player.rankTier} Commander</p>

                                <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-white/5">
                                    <div className="text-center">
                                        <div className="text-lg font-black">{player.mmr}</div>
                                        <div className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Neural MMR</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-lg font-black">{player.totalWins}</div>
                                        <div className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Victories</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Main Leaderboard Table */}
            <div className="max-w-5xl mx-auto bg-white/[0.02] border border-white/10 rounded-[2.5rem] overflow-hidden relative z-10 backdrop-blur-xl">
                <div className="grid grid-cols-12 p-6 bg-white/[0.05] border-b border-white/10 text-[9px] font-black uppercase tracking-widest text-gray-400">
                    <div className="col-span-1">Rank</div>
                    <div className="col-span-5 px-4">Commander</div>
                    <div className="col-span-2 text-center">Neural MMR</div>
                    <div className="col-span-2 text-center">Victories</div>
                    <div className="col-span-2 text-right">Combat Level</div>
                </div>

                <div className="max-h-[600px] overflow-y-auto no-scrollbar">
                    {loading ? (
                        <div className="p-20 text-center">
                            <Zap className="mx-auto text-blue-500 animate-pulse mb-4" size={32} />
                            <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Synchronizing Global Rankings...</p>
                        </div>
                    ) : (
                        leaders.map((player) => (
                            <div
                                key={player.username}
                                className="grid grid-cols-12 p-6 items-center hover:bg-white/[0.03] border-b border-white/[0.03] transition-all group"
                            >
                                <div className="col-span-1 flex justify-center">
                                    {getRankIcon(player.rank)}
                                </div>
                                <div className="col-span-5 px-4 flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-black border border-white/10 group-hover:border-blue-500/50 transition-all">
                                        <img src={player.avatarUrl || DEFAULT_AVATAR} alt="Avatar" className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-black uppercase tracking-tight group-hover:text-blue-400 transition-colors">{player.username}</div>
                                        <div className={`text-[8px] font-black uppercase tracking-widest ${getTierColor(player.rankTier)}`}>{player.rankTier} Grade</div>
                                    </div>
                                </div>
                                <div className="col-span-2 text-center">
                                    <div className="text-sm font-bold font-mono">{player.mmr}</div>
                                </div>
                                <div className="col-span-2 text-center">
                                    <div className="text-sm font-bold font-mono text-cyan-400">{player.totalWins}</div>
                                </div>
                                <div className="col-span-2 text-right">
                                    <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full text-blue-400 text-[10px] font-black">
                                        LVL {player.level}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Custom Styles for Podium & Scrollbar */}
            <style jsx>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
