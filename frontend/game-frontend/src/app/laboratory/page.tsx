"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Cpu, Zap, FastForward, TrendingUp, FlaskConical, Target, Shield, ArrowLeft, Lock, Unlock, Database } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Technology {
    id: string;
    name: string;
    description: string;
    cost: number;
    effectType: string;
    effectValue: number;
    iconUrl: string;
    isUnlocked: boolean;
}

export default function LaboratoryPage() {
    const [techs, setTechs] = useState<Technology[]>([]);
    const [credits, setCredits] = useState(0);
    const [loading, setLoading] = useState(true);
    const [unlockingId, setUnlockingId] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [techData, profileData] = await Promise.all([
                    apiFetch('/api/tech'),
                    apiFetch('/api/users/me')
                ]);
                setTechs(techData);
                setCredits(profileData.researchCredits || 0);
            } catch (err) {
                console.error("Lab initialization failed:", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const handleUnlock = async (techId: string) => {
        setUnlockingId(techId);
        try {
            const result = await apiFetch(`/api/tech/unlock/${techId}`, {
                method: 'POST'
            });
            setCredits(result.creditsRemaining);
            setTechs(prev => prev.map(t => t.id === techId ? { ...t, isUnlocked: true } : t));
        } catch (err: any) {
            alert(err.message || "Synthesis failed.");
        } finally {
            setUnlockingId(null);
        }
    };

    const getIcon = (iconName: string, unlocked: boolean) => {
        const props = { size: 24, className: unlocked ? "text-blue-400" : "text-gray-600" };
        switch (iconName) {
            case 'zap': return <Zap {...props} />;
            case 'fast-forward': return <FastForward {...props} />;
            case 'trending-up': return <TrendingUp {...props} />;
            case 'cpu': return <Cpu {...props} />;
            default: return <FlaskConical {...props} />;
        }
    };

    if (loading) return (
        <div className="h-screen bg-[#02020a] flex flex-col items-center justify-center font-black text-blue-500 tracking-[0.3em] uppercase animate-pulse">
            <FlaskConical className="mb-4 animate-bounce" size={48} />
            Initializing Neural Synthesis...
        </div>
    );

    return (
        <div className="min-h-screen bg-[#02020a] text-white p-12 flex flex-col items-center font-sans overflow-x-hidden">
            {/* Background Atmosphere */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/5 blur-[200px]" />
                <div className="absolute bottom-0 right-[-10%] w-[40%] h-[40%] bg-purple-600/5 blur-[200px]" />
            </div>

            {/* Header */}
            <div className="w-full max-w-6xl flex justify-between items-center mb-16 relative z-10">
                <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-3 text-gray-500 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest bg-white/5 border border-white/10 px-6 py-3 rounded-2xl"
                >
                    <ArrowLeft size={14} /> Back to Deck
                </button>

                <div className="flex flex-col items-center">
                    <h1 className="text-4xl font-black uppercase tracking-tighter text-white mb-2">NEURAL LABORATORY</h1>
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.4em] text-blue-400">
                        <Database size={10} /> Persistent Tech Evolution System
                    </div>
                </div>

                <div className="bg-blue-600/10 border border-blue-500/30 px-8 py-4 rounded-[2rem] flex flex-col items-center">
                    <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1">Research Credits</div>
                    <div className="text-2xl font-black text-white">{credits.toLocaleString()} RC</div>
                </div>
            </div>

            {/* Tech Grid */}
            <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
                {techs.map((tech) => (
                    <div
                        key={tech.id}
                        className={`group p-8 rounded-[2.5rem] border transition-all duration-500 flex flex-col relative overflow-hidden ${tech.isUnlocked ? 'bg-blue-600/5 border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.1)]' : 'bg-white/[0.02] border-white/5 grayscale-[0.8]'}`}
                    >
                        {/* Status Pin */}
                        <div className={`absolute top-6 right-8 text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-2 ${tech.isUnlocked ? 'text-blue-400' : 'text-gray-600'}`}>
                            {tech.isUnlocked ? <><Unlock size={10} /> Synthesized</> : <><Lock size={10} /> Locked</>}
                        </div>

                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all group-hover:scale-110 ${tech.isUnlocked ? 'bg-blue-500/10' : 'bg-white/5'}`}>
                            {getIcon(tech.iconUrl, tech.isUnlocked)}
                        </div>

                        <h3 className="text-xl font-black uppercase tracking-tight text-white mb-3">{tech.name}</h3>
                        <p className="text-xs text-gray-500 leading-relaxed font-medium mb-8 min-h-[48px]">
                            {tech.description}
                        </p>

                        <div className="mt-auto flex flex-col gap-4">
                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-t border-white/5 pt-4">
                                <span className="text-gray-500">Upgrade Value</span>
                                <span className="text-blue-400">+{Math.round(tech.effectValue * 100)}%</span>
                            </div>

                            {!tech.isUnlocked ? (
                                <button
                                    onClick={() => handleUnlock(tech.id)}
                                    disabled={unlockingId !== null || credits < tech.cost}
                                    className="w-full py-4 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all border border-white/10 flex items-center justify-center gap-3"
                                >
                                    {unlockingId === tech.id ? (
                                        "Synthesizing..."
                                    ) : (
                                        <>
                                            <FlaskConical size={14} /> Buy Blueprint ({tech.cost} RC)
                                        </>
                                    )}
                                </button>
                            ) : (
                                <div className="w-full py-4 bg-blue-600/20 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] text-blue-400 text-center border border-blue-500/30">
                                    Integration Complete
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Lore Footer */}
            <div className="mt-20 max-w-2xl text-center opacity-30 text-[10px] uppercase tracking-[0.3em] font-black leading-loose text-gray-500">
                All permanent synaptic enhancements are backed by the Galactic Neural Council. Synthesis is irreversible once the blueprint has been integrated into your neural core.
            </div>
        </div>
    );
}
