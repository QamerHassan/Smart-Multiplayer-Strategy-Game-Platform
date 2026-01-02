"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User as UserIcon, Shield, Target, Clock, LogOut, Edit3, Save, Camera, Trophy, Star, Zap, Info, FlaskConical, ChevronRight, Medal, Swords } from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';
import AvatarGallery from '@/components/AvatarGallery';
import { apiFetch } from '@/lib/api';
import TacticalBriefing from '@/components/TacticalBriefing';


interface UserProfile {
    username: string;
    email: string;
    totalWins: number;
    totalMatches: number;
    level: number;
    experience: number;
    mmr: number;
    rankTier: string;
    bio: string;
    avatarUrl: string;
    twitterHandle?: string;
    discordId?: string;
    createdAt: string;
    role: string;
}

interface Achievement {
    id: string;
    name: string;
    description: string;
    iconUrl: string;
    isUnlocked: boolean;
    unlockedAt?: string;
}

interface MatchHistory {
    matchId: string;
    playedAt: string;
    durationSeconds: number;
    winnerName: string;
    isVictory: boolean;
    score: number;
    status: string;
}

export default function Dashboard() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [matches, setMatches] = useState<MatchHistory[]>([]);
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [isEditingBio, setIsEditingBio] = useState(false);
    const [newBio, setNewBio] = useState('');
    const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const router = useRouter();

    const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";
    const DEFAULT_ICON = "https://api.dicebear.com/7.x/shapes/svg?seed=achievement";

    useEffect(() => {
        // Fetch Profile
        apiFetch('/api/users/me')
            .then(data => {
                setProfile(data);
                setNewBio(data.bio || '');
            })
            .catch(err => {
                console.warn("Profile fetch error (quiet):", err);
                router.push('/login');
            });

        // Fetch Matches
        apiFetch('/api/users/matches')
            .then(data => setMatches(Array.isArray(data) ? data : []))
            .catch(err => {
                console.warn("Match history fetch error (quiet):", err);
                setMatches([]);
            });

        // Fetch Achievements
        apiFetch('/api/users/achievements')
            .then(data => setAchievements(data))
            .catch(err => console.warn("Achievements fetch error (quiet):", err));

    }, [router]);


    const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
        try {
            await apiFetch('/api/users/profile', {
                method: 'PUT',
                body: JSON.stringify(updates)
            });
            setProfile(prev => prev ? { ...prev, ...updates } : null);
            setIsEditingBio(false);
        } catch (err) {
            console.warn("Update profile error (quiet):", err);
        }
    };


    const analyzeMatch = async (matchId: string) => {
        setIsAnalyzing(true);
        try {
            const data = await apiFetch(`/api/games/${matchId}/analyze`, {
                method: 'POST',
            });
            setAnalysisResult(data);
        } catch (error) {
            console.warn("Analyze match error (quiet):", error);
        } finally {
            setIsAnalyzing(false);
        }
    };


    if (!profile) return <div className="min-h-screen flex items-center justify-center text-blue-400 font-black uppercase tracking-[0.3em] animate-pulse">Syncing Commander Profile...</div>;

    const winRate = profile.totalMatches > 0 ? Math.round((profile.totalWins / profile.totalMatches) * 100) : 0;

    return (
        <div className="min-h-screen bg-[#02020a] text-white p-8 flex flex-col items-center relative gap-12 font-sans overflow-x-hidden">
            {/* Background Atmosphere */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[150px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[150px]" />
            </div>

            {/* Top Navigation */}
            <div className="w-full max-w-6xl flex justify-between items-center relative z-10 font-black text-[10px] uppercase tracking-widest">
                <button onClick={() => router.push('/lobby')} className="group flex items-center gap-3 hover:text-blue-400 transition-all">
                    <div className="p-2 bg-white/5 border border-white/10 rounded-lg group-hover:border-blue-500/50">
                        <Clock size={16} />
                    </div>
                    Return to Nexus
                </button>
                <div className="flex items-center gap-6">
                    <ThemeToggle />
                    <button onClick={() => { localStorage.removeItem('token'); router.push('/login'); }} className="text-red-500 hover:text-red-400 flex items-center gap-2">
                        <LogOut size={14} /> Exit Simulation
                    </button>
                </div>
            </div>

            {/* Dashboard Header - Premium Layout */}
            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
                {/* Profile Card */}
                <div className="lg:col-span-4 bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-10 flex flex-col items-center text-center shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <UserIcon size={200} />
                    </div>

                    <div className="relative mb-8">
                        <div className="w-32 h-32 rounded-[2rem] p-[2px] bg-gradient-to-br from-blue-500 to-purple-600 shadow-xl overflow-hidden shadow-blue-500/20">
                            <div className="w-full h-full rounded-[1.9rem] bg-black flex items-center justify-center overflow-hidden">
                                <img src={profile.avatarUrl || DEFAULT_AVATAR} alt="Avatar" className="w-full h-full object-cover" />
                            </div>
                        </div>
                        <button
                            onClick={() => setIsAvatarModalOpen(true)}
                            className="absolute -bottom-2 -right-2 bg-blue-600 p-2.5 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all text-white border border-white/20"
                        >
                            <Camera size={14} />
                        </button>
                    </div>

                    <h1 className="text-3xl font-black uppercase tracking-tighter mb-1 text-white">{profile.username}</h1>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-400 mb-6">
                        <span>Lvl {profile.level}</span>
                        <span className="w-1 h-1 bg-white/20 rounded-full" />
                        <span className="text-purple-400">{profile.rankTier} Commander</span>
                    </div>

                    {/* Bio Section */}
                    <div className="w-full text-left bg-black/40 border border-white/5 rounded-2xl p-6 relative group/bio">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Broadcast Bio</span>
                            <button
                                onClick={() => isEditingBio ? handleUpdateProfile({ bio: newBio }) : setIsEditingBio(true)}
                                className="text-gray-500 hover:text-blue-400 transition-colors"
                            >
                                {isEditingBio ? <Save size={12} /> : <Edit3 size={12} />}
                            </button>
                        </div>
                        {isEditingBio ? (
                            <textarea
                                value={newBio}
                                onChange={(e) => setNewBio(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-blue-500/50 min-h-[80px] font-mono"
                            />
                        ) : (
                            <p className="text-xs text-gray-300 leading-relaxed italic">"{profile.bio}"</p>
                        )}
                    </div>
                </div>

                {/* Performance & Achievements */}
                <div className="lg:col-span-8 flex flex-col gap-8">
                    {/* Stats Horizontal */}
                    <div className="grid grid-cols-3 gap-6">
                        {[
                            { label: 'Tactical Wins', value: profile.totalWins, icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
                            { label: 'Neural MMR', value: profile.mmr, icon: Zap, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                            { label: 'Battle History', value: profile.totalMatches, icon: Target, color: 'text-purple-400', bg: 'bg-purple-400/10' }
                        ].map((stat) => (
                            <div key={stat.label} className="bg-white/[0.03] border border-white/10 rounded-[2rem] p-6 flex flex-col items-center gap-2 group hover:border-white/20 transition-all">
                                <div className={`p-3 ${stat.bg} ${stat.color} rounded-2xl mb-1`}>
                                    <stat.icon size={18} />
                                </div>
                                <div className="text-2xl font-black">{stat.value}</div>
                                <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Global Leaderboard Button */}
                        <button
                            onClick={() => router.push('/leaderboard')}
                            className="p-6 bg-white/[0.03] border border-white/10 rounded-[2rem] hover:border-blue-500/50 transition-all group flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-400">
                                    <Medal size={20} />
                                </div>
                                <div className="text-left">
                                    <div className="text-sm font-black uppercase tracking-tight text-white">Ranking</div>
                                    <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Global Apex</div>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                        </button>

                        {/* Alliances Button */}
                        <button
                            onClick={() => router.push('/alliances')}
                            className="p-6 bg-white/[0.03] border border-white/10 rounded-[2rem] hover:border-cyan-500/50 transition-all group flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-cyan-500/10 rounded-2xl text-cyan-400">
                                    <Shield size={20} />
                                </div>
                                <div className="text-left">
                                    <div className="text-sm font-black uppercase tracking-tight text-white">Coalitions</div>
                                    <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Alliances</div>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                        </button>

                        {/* Tournaments Button - NEW */}
                        <button
                            onClick={() => router.push('/tournaments')}
                            className="p-6 bg-white/[0.03] border border-white/10 rounded-[2rem] hover:border-orange-500/50 transition-all group flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-500/10 rounded-2xl text-orange-400">
                                    <Swords size={20} />
                                </div>
                                <div className="text-left">
                                    <div className="text-sm font-black uppercase tracking-tight text-white">Championship</div>
                                    <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Live Arena</div>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-gray-600 group-hover:text-orange-400 group-hover:translate-x-1 transition-all" />
                        </button>

                        <button
                            onClick={() => router.push('/laboratory')}
                            className="p-6 bg-white/[0.03] border border-white/10 rounded-[2rem] hover:border-purple-500/50 transition-all group flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-400">
                                    <FlaskConical size={20} />
                                </div>
                                <div className="text-left">
                                    <div className="text-sm font-black uppercase tracking-tight text-white">Laboratory</div>
                                    <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">R&D Synthesis</div>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-gray-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                        </button>
                    </div>

                    {/* Battle Pass Access - Phase 12 */}
                    <button
                        onClick={() => router.push('/battle-pass')}
                        className="w-full p-10 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded-[3rem] flex items-center justify-between group hover:from-cyan-600/30 hover:to-blue-600/30 transition-all shadow-xl shadow-cyan-500/10"
                    >
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 group-hover:border-cyan-400/50 transition-all relative">
                                <Trophy size={24} className="text-cyan-400 group-hover:rotate-12 transition-transform" />
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse border-2 border-[#050510]" />
                            </div>
                            <div className="text-left">
                                <div className="text-xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                                    Nebular Uprising <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded-md">LIVE</span>
                                </div>
                                <div className="text-[10px] font-black text-cyan-400/60 uppercase tracking-widest mt-1">Season 1: XP Rewards & Fleet Cosmetics</div>
                            </div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-full group-hover:translate-x-2 transition-transform">
                            <ChevronRight size={20} className="text-white/40 group-hover:text-white" />
                        </div>
                    </button>

                    {/* AI Tactical Briefing - Phase 8 */}
                    <TacticalBriefing />

                    {/* Previous Single Full-Width Button removed for split design */}
                    {/* Laboratory Access Button removed */}


                    {/* Achievement Shelf - New Visual */}

                    <div className="bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2">
                                <Star size={14} className="text-blue-400" />
                                Achievement Shelf
                            </h2>
                            <span className="text-[9px] font-black text-blue-400 underline cursor-pointer">View Library</span>
                        </div>
                        <div className="flex flex-wrap gap-4">
                            {achievements.map((ach) => (
                                <div key={ach.id} className={`group relative w-16 h-16 rounded-2xl p-[1px] transition-all hover:scale-110 ${ach.isUnlocked ? 'bg-gradient-to-br from-blue-500 to-purple-600' : 'bg-white/10 opacity-30 cursor-not-allowed'}`}>
                                    <div className="w-full h-full rounded-2xl bg-black flex items-center justify-center overflow-hidden">
                                        <img src={ach.iconUrl || DEFAULT_ICON} alt={ach.name} className="w-10 h-10 object-contain" />
                                    </div>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-48 p-4 bg-[#0a0a20] border border-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                                        <div className="text-[11px] font-black text-white uppercase mb-1">{ach.name}</div>
                                        <div className="text-[9px] text-gray-500 leading-relaxed font-mono">{ach.description}</div>
                                        {ach.isUnlocked && (
                                            <div className="mt-2 text-[8px] text-green-400 font-black uppercase tracking-widest">UNLOCKED</div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mission Log - Bottom Section */}
            <div className="w-full max-w-6xl bg-white/[0.03] border border-white/10 rounded-[3rem] p-10 relative z-10">
                <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-tighter text-white">Mission Log</h2>
                        <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mt-1">SDR_PROTOCOL_ACTIVE // TRANSMISSION_STABLE</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="px-5 py-2 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-[9px] font-black uppercase">Win Rate: {winRate}%</div>
                        <div className="px-5 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] font-black uppercase">XP Pool: {profile.experience}</div>
                    </div>
                </div>

                {matches.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center opacity-20 grayscale">
                        <Info size={48} className="mb-4" />
                        <p className="text-xs font-black uppercase tracking-widest">Awaiting sector deployment...</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {matches.map((match) => (
                            <div key={match.matchId} className="group flex items-center justify-between p-6 bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 rounded-[1.5rem] transition-all cursor-crosshair">
                                <div className="flex items-center gap-6">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-[10px] ${match.isVictory ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                        {match.isVictory ? 'WIN' : 'LOSS'}
                                    </div>
                                    <div>
                                        <div className="text-xs font-black text-white uppercase tracking-widest">Opponent Defeated: {match.winnerName}</div>
                                        <div className="text-[9px] text-gray-500 font-mono mt-1">MATCH_ID: {match.matchId.substring(0, 8)} • {new Date(match.playedAt).toLocaleString()}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-8">
                                    <div className="text-right">
                                        <div className="text-xs font-black text-white">{Math.floor(match.durationSeconds / 60)}m {Math.floor(match.durationSeconds % 60)}s</div>
                                        <div className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Duration</div>
                                    </div>
                                    <button
                                        onClick={() => analyzeMatch(match.matchId)}
                                        disabled={isAnalyzing}
                                        className="px-6 py-2.5 bg-blue-600/10 hover:bg-blue-600 border border-blue-500 text-blue-400 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all disabled:opacity-50"
                                    >
                                        {isAnalyzing ? "Processing..." : "AI Analyze"}
                                    </button>
                                    <button
                                        onClick={() => router.push(`/replay/${match.matchId}`)}
                                        className="px-6 py-2.5 bg-purple-600/10 hover:bg-purple-600 border border-purple-500 text-purple-400 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all"
                                    >
                                        Watch Replay
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* AI Analysis Result Overlay */}
            {
                analysisResult && (
                    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[200] flex items-center justify-center p-4 animate-in fade-in zoom-in duration-300">
                        <div className="bg-[#050510] border border-purple-500/30 w-full max-w-xl rounded-[2.5rem] p-10 relative shadow-[0_0_50px_rgba(168,85,247,0.2)]">
                            <button onClick={() => setAnalysisResult(null)} className="absolute top-6 right-6 text-gray-500 hover:text-white"><X size={20} /></button>
                            <h2 className="text-3xl font-black text-purple-400 uppercase tracking-tighter mb-8 flex items-center gap-3">
                                <Star className="text-purple-400 animate-pulse" />
                                Tactical Debrief
                            </h2>

                            <div className="space-y-6">
                                <div className="p-6 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
                                    <h3 className="text-[10px] font-black text-purple-300 uppercase tracking-widest mb-2">Performance Rating</h3>
                                    <div className="text-5xl font-black text-white">{analysisResult.rating}</div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Intelligence Insights</h3>
                                    {analysisResult.insights?.map((insight: string, idx: number) => (
                                        <div key={idx} className="flex gap-4 items-start p-4 bg-white/5 border border-white/10 rounded-2xl text-xs text-gray-300 leading-relaxed">
                                            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-1.5 flex-shrink-0" />
                                            {insight}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button onClick={() => setAnalysisResult(null)} className="w-full mt-10 py-4 bg-purple-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-purple-500 transition-all text-white shadow-xl shadow-purple-600/20">
                                Acknowledge Replay
                            </button>
                        </div>
                    </div>
                )
            }

            {/* Avatar Modal */}
            <AvatarGallery
                isOpen={isAvatarModalOpen}
                onClose={() => setIsAvatarModalOpen(false)}
                currentAvatar={profile.avatarUrl}
                onSelect={(url) => handleUpdateProfile({ avatarUrl: url })}
            />
        </div >
    );
}

function X({ size }: { size: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>; }
