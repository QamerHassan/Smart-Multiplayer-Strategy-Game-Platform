"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Shield, Users, Trophy, Star, ArrowLeft, LogOut, Trash2, ShieldAlert, Target, MessageSquare } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Member {
    id: string;
    username: string;
    avatarUrl: string;
    level: number;
    mmr: number;
    allianceRole: string;
}

interface AllianceDetail {
    id: string;
    name: string;
    tag: string;
    description: string;
    emblemUrl: string;
    leaderId: string;
    totalMMR: number;
    level: number;
    allianceRole?: string;
    members: Member[];
}

export default function AllianceDetailPage() {
    const { id } = useParams();
    const [alliance, setAlliance] = useState<AllianceDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const router = useRouter();

    const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";
    const DEFAULT_EMBLEM = "https://api.dicebear.com/7.x/identicon/svg?seed=alliance";

    useEffect(() => {
        fetchDetails();
        fetchMe();
    }, [id]);

    const fetchDetails = async () => {
        try {
            const data = await apiFetch(`/api/alliances/${id}`);
            setAlliance(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMe = async () => {
        try {
            const me = await apiFetch('/api/users/me');
            setCurrentUser(me);
        } catch (err) {
            console.error(err);
        }
    };

    const handleKick = async (memberId: string, username: string) => {
        if (!confirm(`Confirm unit purging: ${username}?`)) return;
        try {
            await apiFetch(`/api/alliances/${id}/kick/${memberId}`, { method: 'POST' });
            fetchDetails();
        } catch (err) {
            alert("Exclusion protocol failed.");
        }
    };

    const handleLeave = async () => {
        if (!confirm("Confirm servering neural link with this coalition?")) return;
        try {
            await apiFetch('/api/alliances/leave', { method: 'POST' });
            router.push('/alliances');
        } catch (err) {
            alert("Severance protocol failed. Leaders cannot leave without dissolution.");
        }
    };

    const isLeader = alliance?.leaderId === currentUser?.id || alliance?.allianceRole === 'Leader';

    if (loading) return <div className="min-h-screen bg-[#050510] flex items-center justify-center font-mono text-blue-500 animate-pulse text-xs">SYNCHRONIZING SECURE FREQUENCY...</div>;
    if (!alliance) return <div className="min-h-screen bg-[#050510] flex items-center justify-center font-mono text-red-500 text-xs">SECTOR NOT FOUND. RETURNING TO LOBBY...</div>;

    return (
        <div className="min-h-screen bg-[#050510] text-gray-200 p-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Navigation */}
                <button onClick={() => router.push('/alliances')} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors group">
                    <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                    Archive Directory
                </button>

                {/* Hero Header */}
                <div className="relative p-12 bg-white/[0.02] border border-white/10 rounded-[3rem] overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                        <Shield size={300} />
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                        <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-400 p-[3px] shadow-2xl shadow-blue-500/20">
                            <div className="w-full h-full rounded-[1.4rem] bg-black overflow-hidden flex items-center justify-center">
                                <img src={alliance.emblemUrl || DEFAULT_EMBLEM} className="w-full h-full object-cover" alt="Emblem" />
                            </div>
                        </div>

                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-col md:flex-row items-center gap-4 mb-2">
                                <h1 className="text-5xl font-black text-white italic uppercase tracking-tighter">[{alliance.tag}] {alliance.name}</h1>
                                <span className="px-4 py-1.5 bg-blue-600/20 border border-blue-500/30 rounded-full text-[10px] font-black text-blue-400 uppercase tracking-widest">
                                    CORE LEVEL {alliance.level}
                                </span>
                            </div>
                            <p className="text-lg text-gray-400 italic font-medium mb-6">"{alliance.description}"</p>

                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                <div className="flex items-center gap-2 bg-black/60 px-4 py-2 rounded-xl border border-white/5">
                                    <Trophy size={14} className="text-yellow-500" />
                                    <span className="text-xs font-black text-white tracking-widest">{alliance.totalMMR} TOTAL MMR</span>
                                </div>
                                <div className="flex items-center gap-2 bg-black/60 px-4 py-2 rounded-xl border border-white/5">
                                    <Users size={14} className="text-blue-500" />
                                    <span className="text-xs font-black text-white tracking-widest">{alliance.members.length} UNITS ASSIGNED</span>
                                </div>
                            </div>
                        </div>

                        {alliance.id === currentUser?.allianceId && (
                            <div className="flex gap-4">
                                <button className="p-4 bg-purple-600/20 border border-purple-500/30 rounded-2xl text-purple-400 hover:bg-purple-600/30 transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                                    <MessageSquare size={16} /> Comms
                                </button>
                                <button onClick={handleLeave} className="p-4 bg-red-600/20 border border-red-500/30 rounded-2xl text-red-500 hover:bg-red-600/30 transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                                    <LogOut size={16} /> Sever Link
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Member Roster */}
                    <div className="md:col-span-2 space-y-6">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 flex items-center gap-3">
                            <ShieldAlert size={14} /> Active Personnel Status
                            <div className="flex-1 h-[1px] bg-white/5" />
                        </h3>

                        <div className="grid grid-cols-1 gap-4">
                            {alliance.members.map(member => (
                                <div key={member.id} className="group bg-white/[0.02] border border-white/5 p-5 rounded-2xl hover:bg-white/[0.04] hover:border-white/10 transition-all flex items-center gap-5">
                                    <div className="relative">
                                        <img src={member.avatarUrl || DEFAULT_AVATAR} className="w-12 h-12 rounded-xl" alt="Avatar" />
                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-[#050510]" />
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-sm font-black text-white uppercase tracking-tight">{member.username}</span>
                                            {member.allianceRole === 'Leader' && (
                                                <span className="px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/30 rounded-md text-[8px] font-black text-yellow-500 uppercase">Leader</span>
                                            )}
                                        </div>
                                        <div className="flex gap-4 text-[9px] font-black uppercase tracking-widest text-gray-600">
                                            <span>LVL {member.level}</span>
                                            <span className="flex items-center gap-1"><Trophy size={10} /> {member.mmr} MMR</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {isLeader && member.id !== currentUser?.id && (
                                            <button
                                                onClick={() => handleKick(member.id, member.username)}
                                                className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                        <button className="px-4 py-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                                            Profile
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar Stats / Info */}
                    <div className="space-y-8">
                        <section className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 space-y-6">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 mb-4">Tactical Intelligence</h4>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-xs font-medium">
                                    <span className="text-gray-500">Core Integrity</span>
                                    <span className="text-white">98.4%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-cyan-500 w-[98.4%]" />
                                </div>

                                <div className="flex justify-between items-center text-xs font-medium pt-2">
                                    <span className="text-gray-500">Win Probability</span>
                                    <span className="text-blue-400">64.2%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-[64.2%]" />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/5 space-y-4">
                                <div className="flex items-center gap-3">
                                    <Target size={14} className="text-gray-600" />
                                    <div className="text-[10px] font-black text-gray-500 uppercase">Season Rank #128</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Star size={14} className="text-gray-600" />
                                    <div className="text-[10px] font-black text-gray-500 uppercase">Next Tier: IONIC V</div>
                                </div>
                            </div>
                        </section>

                        <div className="p-8 bg-gradient-to-br from-blue-600/10 to-transparent border border-blue-500/10 rounded-3xl">
                            <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Alliance Directives</h4>
                            <p className="text-[11px] leading-relaxed text-gray-500 font-medium italic">"Participation in global combat sectors is mandatory for all personnel. Rewards are shared based on contribution telemetry."</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
