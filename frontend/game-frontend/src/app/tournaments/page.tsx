"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, Clock, Users, Zap, Shield, ChevronRight, Globe, Target, Star, Filter, Home } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Tournament {
    id: string;
    name: string;
    description: string;
    type: string;
    status: string;
    registrationStartDate: string;
    registrationEndDate: string;
    tournamentStartDate: string;
    maxParticipants: number;
    participantCount: number;
    entryFee: number;
    prizePool: number;
    winnerName: string | null;
}

export default function TournamentsPage() {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchTournaments();
    }, []);

    const fetchTournaments = async () => {
        try {
            const data = await apiFetch('/api/tournaments');
            setTournaments(data);
        } catch (err) {
            console.error("Failed to fetch tournaments:", err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Registration': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
            case 'InProgress': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
            case 'Completed': return 'text-green-400 bg-green-400/10 border-green-400/20';
            default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
        }
    };

    return (
        <div className="min-h-screen bg-[#050510] text-gray-200 p-8 font-sans">
            {/* Background Effects */}
            <div className="fixed top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="fixed bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-20">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-blue-400 font-black text-[10px] uppercase tracking-[0.4em]">
                            <Globe size={14} /> Global Tournament Grid // Sector 01
                        </div>
                        <h1 className="text-7xl font-black text-white uppercase tracking-tighter italic bg-gradient-to-r from-white via-blue-400 to-purple-500 bg-clip-text text-transparent">
                            Elite Championships
                        </h1>
                        <p className="text-gray-500 max-w-2xl font-medium leading-relaxed">
                            Battle for galactic supremacy in organized tournament brackets. Earn exclusive Research Credits,
                            Officer Tokens, and unlock Experimental Technologies found nowhere else in the cosmos.
                        </p>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all font-black uppercase text-[10px] tracking-widest text-gray-400 flex items-center gap-2"
                        >
                            <Home size={14} /> Lobby
                        </button>
                        <button
                            className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:scale-105 transition-all"
                        >
                            <Filter size={14} /> Archive
                        </button>
                    </div>
                </div>

                {/* Filters / Stats Bar */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Active Warzones', value: tournaments.filter(t => t.status === 'InProgress').length, icon: Target, color: 'text-yellow-400' },
                        { label: 'Open Enlistments', value: tournaments.filter(t => t.status === 'Registration').length, icon: Users, color: 'text-cyan-400' },
                        { label: 'Total Prize Pool', value: '45.5M', icon: Trophy, color: 'text-purple-400' },
                        { label: 'My Ranking', value: '#1,204', icon: Star, color: 'text-blue-400' }
                    ].map((stat, i) => (
                        <div key={i} className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 flex items-center gap-6 hover:bg-white/[0.04] transition-all">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stat.color} bg-current/10 border border-current/20 shadow-lg shadow-current/5`}>
                                <stat.icon size={20} />
                            </div>
                            <div>
                                <div className="text-2xl font-black text-white">{stat.value}</div>
                                <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {loading ? (
                    <div className="h-[400px] flex flex-col items-center justify-center space-y-6">
                        <div className="relative">
                            <div className="w-16 h-16 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                            <Trophy className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500/40" size={20} />
                        </div>
                        <div className="font-mono text-[10px] text-blue-500 uppercase tracking-[0.5em] animate-pulse">Synchronizing Bracket Database...</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {tournaments.length === 0 ? (
                            <div className="col-span-full py-32 text-center bg-white/[0.01] border border-dashed border-white/10 rounded-[3rem]">
                                <Trophy size={48} className="mx-auto text-gray-800 mb-4" />
                                <div className="text-sm font-black text-gray-600 uppercase tracking-widest italic">No Championship Events Detected in this Sector.</div>
                            </div>
                        ) : (
                            tournaments.map(tournament => (
                                <div
                                    key={tournament.id}
                                    onClick={() => router.push(`/tournaments/${tournament.id}`)}
                                    className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-8 hover:border-blue-500/40 hover:bg-white/[0.04] transition-all group cursor-pointer relative overflow-hidden backdrop-blur-2xl"
                                >
                                    {/* Glass reflection effect */}
                                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none" />

                                    <div className="flex justify-between items-start mb-8 relative">
                                        <div className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${getStatusColor(tournament.status)} shadow-lg shadow-current/5`}>
                                            {tournament.status}
                                        </div>
                                        <div className="flex -space-x-3">
                                            {[...Array(3)].map((_, i) => (
                                                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#050510] bg-white/5 flex items-center justify-center overflow-hidden">
                                                    <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${tournament.name}-${i}`} alt="Avatar" className="w-full h-full object-cover" />
                                                </div>
                                            ))}
                                            <div className="w-8 h-8 rounded-full border-2 border-[#050510] bg-blue-600 flex items-center justify-center text-[10px] font-black">
                                                +{tournament.participantCount}
                                            </div>
                                        </div>
                                    </div>

                                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4 italic group-hover:text-blue-400 transition-colors">
                                        {tournament.name}
                                    </h2>

                                    <p className="text-[11px] text-gray-500 mb-8 italic leading-relaxed line-clamp-2">
                                        "{tournament.description}"
                                    </p>

                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div className="bg-black/40 p-4 rounded-3xl border border-white/5 space-y-1">
                                            <div className="text-[8px] text-gray-600 uppercase font-black tracking-widest flex items-center gap-1">
                                                <Users size={10} /> Enlisted
                                            </div>
                                            <div className="text-lg font-black text-white italic">
                                                {tournament.participantCount} <span className="text-[10px] text-gray-600 normal-case italic font-medium">/ {tournament.maxParticipants}</span>
                                            </div>
                                        </div>
                                        <div className="bg-black/40 p-4 rounded-3xl border border-white/5 space-y-1">
                                            <div className="text-[8px] text-gray-600 uppercase font-black tracking-widest flex items-center gap-1">
                                                <Zap size={10} /> Prize Pool
                                            </div>
                                            <div className="text-lg font-black text-purple-400 italic">
                                                {tournament.prizePool.toLocaleString()} <span className="text-[10px] text-gray-600">RC</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                        <div className="flex items-center gap-3 text-gray-500 font-mono text-[9px] uppercase tracking-widest">
                                            <Clock size={12} /> Starts {new Date(tournament.tournamentStartDate).toLocaleDateString()}
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-blue-600 transition-all text-gray-600 group-hover:text-white shadow-inner">
                                            <ChevronRight size={18} />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
