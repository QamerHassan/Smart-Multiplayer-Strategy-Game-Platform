"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { ArrowLeft, Users, Trophy, Calendar, ShieldAlert, Zap, Star, Globe, ShieldCheck, ChevronRight, Home, Clock, Swords } from 'lucide-react';
import BracketView from '@/components/BracketView';

interface Participant {
    id: string;
    userId: string;
    username: string;
    avatarUrl: string;
    seed: number;
    isEliminated: boolean;
}

interface BracketMatch {
    id: string;
    roundNumber: number;
    matchOrder: number;
    isCompleted: boolean;
    scheduledTime: string;
    player1: { id: string; username: string; avatarUrl: string } | null;
    player2: { id: string; username: string; avatarUrl: string } | null;
    winner: { id: string; username: string } | null;
    gameMatchId: string | null;
}

interface TournamentDetail {
    id: string;
    name: string;
    description: string;
    type: string;
    status: string;
    registrationStartDate: string;
    registrationEndDate: string;
    tournamentStartDate: string;
    maxParticipants: number;
    entryFee: number;
    prizePool: number;
    exclusiveTechIds: string;
    winner: { id: string; username: string; avatarUrl: string } | null;
    participants: Participant[];
    matches: BracketMatch[];
}

export default function TournamentDetailPage() {
    const router = useRouter();
    const params = useParams();
    const [tournament, setTournament] = useState<TournamentDetail | null>(null);
    const [userProfile, setUserProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [starting, setStarting] = useState(false);

    useEffect(() => {
        if (params.id) {
            fetchTournament(params.id as string);
            fetchUser();
        }
    }, [params.id]);

    const fetchUser = async () => {
        try {
            const data = await apiFetch('/api/users/me');
            setUserProfile(data);
        } catch (e) {
            console.error("User fetch failed", e);
        }
    };

    const fetchTournament = async (id: string) => {
        setLoading(true);
        try {
            const data = await apiFetch(`/api/tournaments/${id}`);
            setTournament(data);
        } catch (error) {
            console.error("Failed to fetch tournament:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!tournament) return;
        setRegistering(true);
        try {
            await apiFetch(`/api/tournaments/${tournament.id}/register`, { method: 'POST' });
            alert("Enlistment Confirmed. Biological signatures synchronized.");
            fetchTournament(tournament.id);
        } catch (error: any) {
            alert(error.message || "Link Refused: Requirement check failed.");
        } finally {
            setRegistering(false);
        }
    };

    const handleStart = async () => {
        if (!tournament) return;
        setStarting(true);
        try {
            await apiFetch(`/api/tournaments/${tournament.id}/start`, { method: 'POST' });
            fetchTournament(tournament.id);
        } catch (error: any) {
            alert(error.message || "System error during initialization.");
        } finally {
            setStarting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-[#02020a] flex flex-col items-center justify-center space-y-6">
            <div className="w-16 h-16 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <div className="font-mono text-[10px] text-blue-500 uppercase tracking-[0.5em] animate-pulse">Scanning Sector...</div>
        </div>
    );

    if (!tournament) return (
        <div className="min-h-screen bg-[#02020a] flex flex-col items-center justify-center space-y-4">
            <ShieldAlert size={48} className="text-red-500/50" />
            <div className="font-black text-white uppercase tracking-widest">Sector Data Corrupted</div>
            <button onClick={() => router.push('/tournaments')} className="px-6 py-2 bg-white/5 rounded-xl text-[10px] uppercase font-black tracking-widest text-gray-400">Abort</button>
        </div>
    );

    const isRegistrationOpen = tournament.status === 'Registration';
    const isUserRegistered = tournament.participants.some(p => p.userId === userProfile?.id);

    return (
        <div className="min-h-screen bg-[#050510] text-gray-200 font-sans selection:bg-blue-500/30">
            {/* Holographic Header Background */}
            <div className="relative h-[45vh] w-full overflow-hidden border-b border-white/5">
                <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-transparent to-[#050510]" />
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_-20%,_rgba(59,130,246,0.15),_transparent)]" />

                {/* Navigation */}
                <div className="absolute top-8 left-8 right-8 z-[60] flex justify-between items-center">
                    <button
                        onClick={() => router.push('/tournaments')}
                        className="group flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 hover:text-white transition-all bg-black/40 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-xl"
                    >
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                        Sector Database
                    </button>
                    <div className="flex gap-4">
                        <button onClick={() => router.push('/dashboard')} className="p-3 bg-black/40 border border-white/10 rounded-2xl text-gray-500 hover:text-white transition-all"><Home size={18} /></button>
                        <button className="p-3 bg-black/40 border border-white/10 rounded-2xl text-gray-500 hover:text-white transition-all"><Globe size={18} /></button>
                    </div>
                </div>

                {/* Tournament Info */}
                <div className="absolute bottom-12 left-12 right-12 z-50 flex flex-col md:flex-row justify-between items-end gap-10">
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border border-blue-500/30 bg-blue-500/10 text-blue-400`}>
                                {tournament.type} // 0x{tournament.id.substring(0, 4)}
                            </div>
                            <div className="w-1 h-1 bg-white/20 rounded-full" />
                            <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                <Clock size={12} /> Ends in 3 Days
                            </div>
                        </div>
                        <h1 className="text-7xl font-black text-white uppercase tracking-tighter italic bg-gradient-to-r from-white via-blue-200 to-blue-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                            {tournament.name}
                        </h1>
                        <p className="text-gray-400 max-w-3xl text-sm italic font-medium leading-relaxed">
                            "{tournament.description}"
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-6 min-w-[300px]">
                        <div className="bg-black/60 border border-white/10 p-8 rounded-[2rem] w-full backdrop-blur-2xl">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Prize Pool Distribution</span>
                                <Trophy size={14} className="text-yellow-500" />
                            </div>
                            <div className="text-4xl font-black text-white mb-2 italic flex items-center gap-3">
                                {tournament.prizePool.toLocaleString()} <span className="text-xs text-blue-500 non-italic">RC</span>
                            </div>
                            <div className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Top 3 Placements Guarded by Syndicate</div>
                        </div>

                        {isRegistrationOpen && (
                            <button
                                onClick={handleRegister}
                                disabled={registering || isUserRegistered}
                                className={`w-full py-6 rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] flex items-center justify-center gap-3 shadow-2xl transition-all group overflow-hidden relative
                                    ${isUserRegistered
                                        ? 'bg-green-600/20 border border-green-500/30 text-green-400 cursor-default'
                                        : 'bg-blue-600 text-white shadow-blue-500/30 hover:bg-blue-500 active:scale-95'}
                                `}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                {isUserRegistered ? <ShieldCheck size={20} /> : <Zap size={20} className="group-hover:rotate-12 transition-transform" />}
                                {registering ? "Confirming Link..." : isUserRegistered ? "Enlistment Verified" : "Enlist into Championship"}
                            </button>
                        )}

                        {tournament.status === 'Registration' && tournament.participants.length >= 2 && (
                            <button
                                onClick={handleStart}
                                disabled={starting}
                                className="w-full py-4 bg-white/5 border border-white/10 text-gray-400 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-white/10 transition-all text-center"
                            >
                                {starting ? "Generating Bracket..." : "Force Initialize Round 1 (Admin)"}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Interface Content */}
            <div className="max-w-7xl mx-auto p-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* Bracket Visualizer - Center Piece */}
                    <div className="lg:col-span-12">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                                    <Swords size={20} className="text-blue-500" /> Tactical Bracket Layout
                                </h2>
                                <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.3em] mt-1 italic">Real-time simulation flow // AI Bracket Distribution</p>
                            </div>
                            <div className="flex gap-4">
                                <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl">
                                    <div className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-1 text-center">Active Sim</div>
                                    <div className="text-xl font-black text-blue-400 italic">4 Live</div>
                                </div>
                                <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl">
                                    <div className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-1 text-center">Remaining</div>
                                    <div className="text-xl font-black text-white italic">{tournament.maxParticipants - tournament.participants.length} Slots</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/[0.01] border border-white/5 rounded-[3rem] min-h-[600px] flex items-center justify-center relative backdrop-blur-3xl overflow-hidden group/board">
                            {/* Background grid pattern */}
                            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                            {tournament.matches.length > 0 ? (
                                <BracketView matches={tournament.matches} participantsCount={tournament.maxParticipants} />
                            ) : (
                                <div className="text-center space-y-6 animate-pulse">
                                    <Zap size={48} className="mx-auto text-gray-800" />
                                    <div className="text-sm font-black text-gray-700 uppercase tracking-[0.4em]">Bracket Initialization Pending Registration Close</div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Member Roster */}
                    <div className="lg:col-span-12 bg-white/[0.02] border border-white/10 rounded-[3rem] p-12">
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                                <Users size={20} className="text-blue-500" /> Enlisted Commanders
                            </h2>
                            <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                                Capacity: {tournament.participants.length} / {tournament.maxParticipants}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                            {tournament.participants.map((p, idx) => (
                                <div key={p.id} className="bg-black/40 border border-white/5 p-4 rounded-3xl flex flex-col items-center gap-3 group/member hover:border-blue-500/30 transition-all">
                                    <div className="relative">
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 p-[1px] group-hover/member:from-blue-500 transition-all">
                                            <div className="w-full h-full rounded-[0.9rem] bg-black overflow-hidden border border-white/10">
                                                <img src={p.avatarUrl} alt="" className="w-full h-full object-cover group-hover/member:scale-110 transition-transform duration-500" />
                                            </div>
                                        </div>
                                        <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-lg border border-[#050510] shadow-xl">
                                            #{p.seed || idx + 1}
                                        </div>
                                    </div>
                                    <div className="text-center min-w-0">
                                        <div className="text-[10px] font-black text-white uppercase tracking-tight truncate group-hover/member:text-blue-400 transition-colors">{p.username}</div>
                                        <div className="text-[8px] font-black text-gray-600 uppercase tracking-widest mt-0.5">LVL {Math.floor(Math.random() * 50) + 1}</div>
                                    </div>
                                </div>
                            ))}
                            {tournament.participants.length < tournament.maxParticipants && (
                                <div className="border border-dashed border-white/10 p-4 rounded-3xl flex flex-col items-center justify-center gap-2 grayscale group/recruit hover:grayscale-0 hover:border-cyan-500/30 cursor-pointer transition-all">
                                    <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                                        <Users size={20} />
                                    </div>
                                    <div className="text-[8px] font-black text-gray-600 uppercase tracking-widest group-hover/recruit:text-cyan-400 transition-all">Await Enlistment</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
