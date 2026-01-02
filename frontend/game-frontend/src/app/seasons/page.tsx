"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { Season, LeaderboardEntry } from '@/lib/types';
import { Calendar, Trophy, Clock, Shield, Medal, ArrowLeft, Crown } from 'lucide-react';

export default function SeasonsPage() {
    const router = useRouter();
    const [currentSeason, setCurrentSeason] = useState<Season | null>(null);
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        fetchSeasonData();
    }, []);

    useEffect(() => {
        if (!currentSeason) return;

        const tick = () => {
            // Calculate end date based on start + duration days
            const start = new Date(currentSeason.startDate);
            const end = new Date(start.getTime() + currentSeason.durationDays * 24 * 60 * 60 * 1000);
            const now = new Date();
            const diff = end.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeLeft("Ended");
            } else {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                setTimeLeft(`${days}d ${hours}h ${minutes}m`);
            }
        };
        tick();
        const interval = setInterval(tick, 60000);
        return () => clearInterval(interval);
    }, [currentSeason]);

    const fetchSeasonData = async () => {
        setLoading(true);
        try {
            const season = await apiFetch('/api/seasons/current');
            setCurrentSeason(season);

            if (season && season.id) {
                const lb = await apiFetch(`/api/seasons/${season.id}/leaderboard`);
                setLeaderboard(Array.isArray(lb) ? lb : []);
            }
        } catch (error) {
            console.error("Failed to fetch season data:", error);
            setCurrentSeason(null);
        } finally {
            setLoading(false);
        }
    };

    const getTierColor = (tier: string) => {
        switch (tier?.toLowerCase()) {
            case 'diamond': return 'text-cyan-400 border-cyan-400 bg-cyan-900/20';
            case 'platinum': return 'text-emerald-400 border-emerald-400 bg-emerald-900/20';
            case 'gold': return 'text-yellow-400 border-yellow-400 bg-yellow-900/20';
            case 'silver': return 'text-slate-300 border-slate-300 bg-slate-800/20';
            default: return 'text-orange-400 border-orange-400 bg-orange-900/20'; // Bronze
        }
    };

    return (
        <div className="min-h-screen p-8 bg-zinc-950 text-white relative flex flex-col items-center">
            {/* Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-zinc-950 to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <button onClick={() => router.push('/hall-of-fame')} className="absolute top-8 right-8 flex items-center gap-2 text-yellow-500 hover:text-yellow-400 z-50 uppercase font-bold text-sm tracking-widest">
                <Crown size={18} /> Hall of Fame
            </button>

            <h1 className="text-5xl font-black mb-12 tracking-wider text-transparent bg-clip-text bg-gradient-to-br from-indigo-400 to-purple-600 relative z-10 uppercase">
                Competitive Seasons
            </h1>

            {loading ? (
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-96 h-32 bg-white/5 rounded-xl"></div>
                    <div className="w-full max-w-4xl h-96 bg-white/5 rounded-xl"></div>
                </div>
            ) : !currentSeason ? (
                <div className="glass-panel p-12 flex flex-col items-center gap-4 border border-white/10 rounded-2xl">
                    <Calendar size={64} className="text-white/20" />
                    <h2 className="text-2xl font-bold text-gray-400">No Active Season</h2>
                    <p className="text-gray-500">The galactic council is currently deliberating the next era of conflict.</p>
                </div>
            ) : (
                <div className="w-full max-w-5xl flex flex-col gap-8 relative z-10">

                    {/* Season Header Card */}
                    <div className="glass-panel p-8 rounded-2xl border border-indigo-500/30 bg-indigo-950/10 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-6">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                                <Trophy size={40} className="text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold text-white mb-1">{currentSeason.name}</h2>
                                <p className="text-indigo-300 text-sm font-mono tracking-widest uppercase mb-4">{currentSeason.theme}</p>
                                <div className="flex gap-4">
                                    <div className="px-3 py-1 rounded bg-black/40 border border-white/10 text-xs text-gray-400 flex items-center gap-2">
                                        <Calendar size={12} /> Started: {new Date(currentSeason.startDate).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Timer */}
                        <div className="text-center bg-black/30 p-4 rounded-xl border border-white/5 min-w-[200px]">
                            <div className="text-xs text-gray-500 uppercase font-bold mb-1 flex items-center justify-center gap-2">
                                <Clock size={12} /> Time Remaining
                            </div>
                            <div className="text-3xl font-mono font-bold text-white tracking-widest">
                                {timeLeft}
                            </div>
                        </div>
                    </div>

                    {/* Rewards Preview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {currentSeason.rewards?.map((reward) => (
                            <div key={reward.id} className={`p-4 rounded-xl border flex items-center gap-4 ${getTierColor(reward.tier)}`}>
                                <div className="p-3 rounded-full bg-black/20">
                                    <Medal size={24} />
                                </div>
                                <div>
                                    <div className="text-xs uppercase font-bold opacity-70">{reward.tier} Tier</div>
                                    <div className="font-bold">{reward.name}</div>
                                    <div className="text-xs opacity-60">Min Rank: #{reward.minRank}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Leaderboard */}
                    <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
                        <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-3">
                                <Shield className="text-indigo-400" /> Top Commanders
                            </h3>
                            <div className="text-xs text-gray-500">
                                Live Rankings
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-black/40 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="p-4">Rank</th>
                                        <th className="p-4">Commander</th>
                                        <th className="p-4 text-right">MMR</th>
                                        <th className="p-4 text-center">Win Rate</th>
                                        <th className="p-4">Tier</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {leaderboard.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-gray-500">
                                                No ranked data available yet. Be the first to conquer!
                                            </td>
                                        </tr>
                                    ) : (
                                        leaderboard.map((entry, index) => (
                                            <tr key={entry.userId} className="hover:bg-white/5 transition-colors">
                                                <td className="p-4 font-mono text-gray-400">
                                                    #{index + 1}
                                                </td>
                                                <td className="p-4 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-500 overflow-hidden">
                                                        {entry.avatarUrl ? (
                                                            <img src={entry.avatarUrl} alt={entry.username} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xs font-bold">{entry.username.charAt(0)}</div>
                                                        )}
                                                    </div>
                                                    <span className={index < 3 ? "text-white font-bold" : "text-gray-300"}>
                                                        {entry.username}
                                                    </span>
                                                    {index === 0 && <Trophy size={14} className="text-yellow-400" />}
                                                </td>
                                                <td className="p-4 text-right font-mono font-bold text-indigo-300">
                                                    {entry.finalMMR}
                                                </td>
                                                <td className="p-4 text-center text-sm">
                                                    {(entry.winRate * 100).toFixed(1)}%
                                                    <div className="w-16 h-1 bg-gray-800 rounded-full mx-auto mt-1 overflow-hidden">
                                                        <div className="h-full bg-green-500" style={{ width: `${entry.winRate * 100}%` }}></div>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`text-xs px-2 py-1 rounded border ${getTierColor(entry.rewardTier || 'Bronze')}`}>
                                                        {entry.rewardTier || 'Unranked'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}
