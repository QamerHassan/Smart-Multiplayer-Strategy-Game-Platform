"use client";

import { useEffect, useState } from 'react';
import { X, Shield, Target, Trophy, Twitter, MessageSquare, Zap, Star } from 'lucide-react';

interface Achievement {
    name: string;
    description: string;
    iconUrl: string;
    unlockedAt: string;
}

interface PlayerProfile {
    username: string;
    totalWins: number;
    totalMatches: number;
    level: number;
    mmr: number;
    rankTier: string;
    bio: string;
    avatarUrl: string;
    twitterHandle?: string;
    discordId?: string;
    allianceTag?: string;
    allianceName?: string;
    achievements: Achievement[];
}


interface PlayerCardProps {
    username: string | null;
    onClose: () => void;
}

import { apiFetch } from '@/lib/api';

export default function PlayerCard({ username, onClose }: PlayerCardProps) {
    const [profile, setProfile] = useState<PlayerProfile | null>(null);
    const [loading, setLoading] = useState(true);

    const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";
    const DEFAULT_ICON = "https://api.dicebear.com/7.x/shapes/svg?seed=achievement";

    useEffect(() => {
        if (!username) return;

        setLoading(true);
        const fetchPlayer = async () => {
            try {
                const data = await apiFetch(`/api/users/profile/${username}`);
                setProfile(data);
            } catch (error) {
                console.error("Player fetch failed:", error);
                setProfile(null);
            } finally {
                setLoading(false);
            }
        };
        fetchPlayer();
    }, [username]);


    if (!username) return null;

    const getRankIcon = (rank: string) => {
        switch (rank) {
            case 'Diamond': return <Trophy className="text-cyan-400" />;
            case 'Platinum': return <Star className="text-slate-200" />;
            case 'Gold': return <Zap className="text-yellow-400" />;
            default: return <Shield className="text-orange-400" />;
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-[#050510] border border-white/10 w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-[0_0_50px_rgba(30,58,138,0.3)] relative group">
                {/* Dynamic Background Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-blue-600/20 blur-[100px] pointer-events-none group-hover:bg-purple-600/20 transition-all duration-1000" />

                <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white z-20">
                    <X size={20} />
                </button>

                {loading ? (
                    <div className="h-[500px] flex flex-col items-center justify-center gap-4">
                        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                        <span className="text-xs font-mono text-blue-400 uppercase tracking-widest">Scanning Sector Assets...</span>
                    </div>
                ) : profile ? (
                    <div className="p-10 flex flex-col items-center">
                        {/* Avatar & Ident */}
                        <div className="relative mb-6">
                            <div className="w-32 h-32 rounded-[2rem] p-[2px] bg-gradient-to-br from-blue-500 to-purple-600 shadow-2xl overflow-hidden shadow-blue-500/30">
                                <div className="w-full h-full rounded-[1.9rem] bg-black flex items-center justify-center overflow-hidden">
                                    <img src={profile.avatarUrl || DEFAULT_AVATAR} alt={profile.username} className="w-full h-full object-cover" />
                                </div>
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-[#0a0a20] border border-white/10 p-2.5 rounded-2xl shadow-xl">
                                {getRankIcon(profile.rankTier)}
                            </div>
                        </div>

                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-1">
                                {profile.allianceTag && <span className="text-blue-400 mr-2">[{profile.allianceTag}]</span>}
                                {profile.username}
                            </h2>

                            <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-400/80">
                                <span>Level {profile.level}</span>
                                <span className="w-1 h-1 bg-white/20 rounded-full" />
                                <span className="text-purple-400">{profile.rankTier} Commander</span>
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="w-full p-6 bg-white/5 border border-white/10 rounded-3xl mb-8 relative overflow-hidden group/bio">
                            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover/bio:opacity-30 transition-opacity">
                                <MessageSquare size={40} />
                            </div>
                            <p className="text-sm text-gray-300 leading-relaxed italic relative z-10">"{profile.bio}"</p>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-3 w-full mb-8">
                            {[
                                { label: 'Wins', value: profile.totalWins, icon: Trophy, color: 'text-yellow-400' },
                                { label: 'MMR', value: profile.mmr, icon: Target, color: 'text-blue-400' },
                                { label: 'Battles', value: profile.totalMatches, icon: Shield, color: 'text-purple-400' }
                            ].map((stat) => (
                                <div key={stat.label} className="bg-black/40 border border-white/5 p-4 rounded-2xl text-center flex flex-col items-center gap-2">
                                    <stat.icon size={14} className={stat.color} />
                                    <div className="text-lg font-black text-white">{stat.value}</div>
                                    <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">{stat.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Achievements Shelf */}
                        <div className="w-full">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Achievement Shelf</h3>
                                <span className="text-[9px] font-bold text-white/20 uppercase">{profile.achievements.length} UNLOCKED</span>
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {profile.achievements.slice(0, 6).map((ach) => (
                                    <div key={ach.name} className="group/ach relative">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/10 to-transparent p-[1px] hover:from-blue-500 transition-all cursor-help">
                                            <div className="w-full h-full rounded-xl bg-black/60 flex items-center justify-center overflow-hidden">
                                                <img src={ach.iconUrl || DEFAULT_ICON} alt={ach.name} className="w-8 h-8 opacity-60 group-hover/ach:opacity-100 transition-opacity" />
                                            </div>
                                        </div>
                                        {/* Simple Tooltip */}
                                        <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-48 p-3 bg-gray-900 border border-white/10 rounded-xl opacity-0 group-hover/ach:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                                            <div className="text-[11px] font-black text-white uppercase mb-1">{ach.name}</div>
                                            <div className="text-[9px] text-gray-400 leading-tight leading-relaxed">{ach.description}</div>
                                        </div>
                                    </div>
                                ))}
                                {profile.achievements.length === 0 && (
                                    <span className="text-[10px] text-gray-600 italic font-mono uppercase">Shelf Vacant. Awaiting Milestones.</span>
                                )}
                            </div>
                        </div>

                        {/* Social Signals */}
                        <div className="mt-8 flex gap-4">
                            {profile.twitterHandle && (
                                <button className="p-3 bg-white/5 hover:bg-blue-400/10 rounded-full transition-colors text-gray-500 hover:text-blue-400">
                                    <Twitter size={18} />
                                </button>
                            )}
                            {profile.discordId && (
                                <button className="p-3 bg-white/5 hover:bg-indigo-400/10 rounded-full transition-colors text-gray-500 hover:text-indigo-400">
                                    <MessageSquare size={18} />
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="h-[500px] flex items-center justify-center text-gray-500 font-mono text-sm uppercase">Commander File Corrupted or Expunged.</div>
                )}
            </div>
        </div>
    );
}
