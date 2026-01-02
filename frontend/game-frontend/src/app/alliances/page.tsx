"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Shield, Plus, Trophy, MessageSquare, ArrowRight, Home, Star } from 'lucide-react';
import { apiFetch } from '@/lib/api';


interface Alliance {
    id: string;
    name: string;
    tag: string;
    description: string;
    emblemUrl: string;
    totalMMR: number;
    level: number;
}

export default function AlliancesPage() {
    const [alliances, setAlliances] = useState<Alliance[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [formData, setFormData] = useState({ name: '', tag: '', description: '' });
    const router = useRouter();
    const [myAllianceId, setMyAllianceId] = useState<string | null>(null);

    const DEFAULT_EMBLEM = "https://api.dicebear.com/7.x/identicon/svg?seed=alliance";

    useEffect(() => {
        fetchAlliances();
        fetchMyStatus();
    }, []);

    const fetchMyStatus = async () => {
        try {
            const me = await apiFetch('/api/users/me');
            setMyAllianceId(me.allianceId);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAlliances = async () => {
        setLoading(true);
        try {
            const data = await apiFetch('/api/alliances');
            setAlliances(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await apiFetch('/api/alliances/create', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            setShowCreate(false);
            fetchAlliances();
            fetchMyStatus();
        } catch (err) {
            alert("Deployment Failed: Ensure you are not already in a coalition.");
        }
    };

    const joinAlliance = async (id: string) => {
        try {
            await apiFetch(`/api/alliances/${id}/join`, { method: 'POST' });
            router.push(`/alliances/${id}`);
        } catch (err) {
            alert("Link Connection Refused: Already assigned to a different sector.");
        }
    };

    return (
        <div className="min-h-screen bg-[#050510] text-gray-200 p-8 font-sans">
            <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
                    <div>
                        <h1 className="text-6xl font-black text-white uppercase tracking-tighter mb-2 italic bg-gradient-to-r from-white to-blue-500 bg-clip-text text-transparent">Galactic Alliances</h1>
                        <p className="text-blue-400 font-mono text-[10px] uppercase tracking-[0.4em] flex items-center gap-2">
                            <Shield size={12} /> Sector Coalition Database // Unified Frequency
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={() => router.push('/dashboard')} className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <Home size={14} /> Lobby
                        </button>
                        {myAllianceId ? (
                            <button onClick={() => router.push(`/alliances/${myAllianceId}`)} className="px-8 py-3 bg-cyan-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all">
                                <Shield size={14} /> My Coalition
                            </button>
                        ) : (
                            <button onClick={() => setShowCreate(true)} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:scale-105 transition-all">
                                <Plus size={14} /> Initialize Coalition
                            </button>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="h-[400px] flex flex-col items-center justify-center space-y-4">
                        <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                        <div className="font-mono text-[10px] text-blue-500 uppercase tracking-[0.5em] animate-pulse">Synchronizing Sector Data...</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {alliances.map(alliance => (
                            <div key={alliance.id} className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-10 hover:border-blue-500/40 hover:bg-white/[0.04] transition-all group relative overflow-hidden backdrop-blur-xl">
                                <div className="absolute -top-10 -right-10 opacity-[0.03] group-hover:scale-110 group-hover:opacity-[0.05] transition-all duration-700 pointer-events-none">
                                    <Shield size={240} />
                                </div>

                                <div className="flex items-center gap-6 mb-8">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 p-[2px] group-hover:from-blue-500/40 group-hover:to-purple-600/40 transition-all">
                                        <div className="w-full h-full rounded-[0.9rem] bg-black flex items-center justify-center overflow-hidden border border-white/5 shadow-inner">
                                            <img src={alliance.emblemUrl || DEFAULT_EMBLEM} alt={alliance.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                                        </div>
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-2xl font-black text-white uppercase tracking-tight italic truncate">[{alliance.tag}]</h2>
                                        <div className="text-[10px] font-black text-blue-500/60 uppercase tracking-widest truncate">{alliance.name}</div>
                                    </div>
                                </div>

                                <p className="text-sm text-gray-500 mb-10 italic leading-relaxed line-clamp-2">"{alliance.description}"</p>

                                <div className="grid grid-cols-2 gap-4 mb-10">
                                    <div className="bg-black/40 p-4 rounded-3xl border border-white/5 group-hover:border-blue-500/10 transition-colors">
                                        <div className="text-[8px] text-gray-600 uppercase font-black tracking-widest mb-1">Total MMR</div>
                                        <div className="text-xl font-black text-white flex items-center gap-2 italic">
                                            <Trophy size={14} className="text-yellow-500/80" /> {alliance.totalMMR}
                                        </div>
                                    </div>
                                    <div className="bg-black/40 p-4 rounded-3xl border border-white/5 group-hover:border-blue-500/10 transition-colors">
                                        <div className="text-[8px] text-gray-600 uppercase font-black tracking-widest mb-1">Core Integrity</div>
                                        <div className="text-xl font-black text-white flex items-center gap-2 italic">
                                            <Star size={14} className="text-blue-500/80" /> {Math.floor(alliance.level)}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => router.push(`/alliances/${alliance.id}`)}
                                        className="flex-1 py-4 bg-white/5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all border border-white/5"
                                    >
                                        View Data
                                    </button>
                                    {!myAllianceId && (
                                        <button
                                            onClick={() => joinAlliance(alliance.id)}
                                            className="px-6 py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-500/20"
                                        >
                                            Join
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Create Modal */}
                {showCreate && (
                    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
                        <div className="bg-[#0a0a20] border border-white/10 w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative">
                            <h2 className="text-3xl font-black text-white uppercase mb-8">Alliance Commission</h2>
                            <form onSubmit={handleCreate} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-black text-gray-500 uppercase mb-2">Coalition Name</label>
                                    <input
                                        required
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all"
                                        placeholder="Super Massive Star Group"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-gray-500 uppercase mb-2">Tactical Tag (3-5 Chars)</label>
                                    <input
                                        required
                                        maxLength={5}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all uppercase"
                                        placeholder="SMSGP"
                                        value={formData.tag}
                                        onChange={e => setFormData({ ...formData, tag: e.target.value.toUpperCase() })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-gray-500 uppercase mb-2">Directive / Bio</label>
                                    <textarea
                                        required
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all h-32 resize-none"
                                        placeholder="Our mission is total galactic dominance..."
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-4 bg-white/5 rounded-2xl font-black uppercase text-xs">Abort</button>
                                    <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase text-xs shadow-lg shadow-blue-500/20 hover:scale-105 transition-all">Commission Alliance</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
