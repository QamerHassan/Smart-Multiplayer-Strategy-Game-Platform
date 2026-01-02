"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Lock, Play, Star, Shield, Cpu, ChevronLeft, Map as MapIcon, RefreshCw, Terminal } from 'lucide-react';
import useSignalR from '@/hooks/useSignalR';
import { apiFetch } from '@/lib/api';

// Campaign Levels Configuration
const CAMPAIGN_LEVELS = [
    { id: 1, name: "Sector Alpha", difficulty: 0.2, reward: "Badge: Rookie" },
    { id: 2, name: "Binary Belt", difficulty: 0.4, reward: "Badge: Scout" },
    { id: 3, name: "Neural Nebula", difficulty: 0.6, reward: "Badge: Analyst" },
    { id: 4, name: "Core Systems", difficulty: 0.8, reward: "Badge: Commander" },
    { id: 5, name: "The Singularity", difficulty: 1.0, reward: "Badge: Legend" },
];

interface LoreResponse {
    name: string;
    theme: string;
    prophecy: string;
}

export default function CampaignPage() {
    const router = useRouter();
    const { connection } = useSignalR('/gameHub');
    const [unlockedLevel, setUnlockedLevel] = useState(1);
    const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
    const [lore, setLore] = useState<LoreResponse | null>(null);
    const [isLoadingLore, setIsLoadingLore] = useState(false);
    const [isDeploying, setIsDeploying] = useState(false);

    // Load progress from LocalStorage (MVP)
    useEffect(() => {
        const savedLevel = localStorage.getItem('campaign_progress');
        if (savedLevel) {
            setUnlockedLevel(parseInt(savedLevel));
        }
    }, []);

    // Fetch Lore when level is selected
    useEffect(() => {
        if (!selectedLevel) return;

        const fetchLore = async () => {
            setIsLoadingLore(true);
            setLore(null);
            try {
                // Call Python AI Service
                // Note: Direct fetch to python service URL or via proxy if needed. 
                // Assuming Next.js rewrites or direct Access-Control-Allow-Origin from AI service.
                // For safety, we often route via Next.js API, but let's try direct first if configured, or mock if fails.

                // Using our apiFetch wrapper for consistency (assuming proxy setup)
                // If proxy isn't set up for 8000, we might need a direct fetch 
                // Let's rely on apiFetch routing to valid endpoints. 
                // If fail, we use fallback mock.

                const res = await fetch('http://localhost:8000/generate-lore', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ seasonNumber: selectedLevel, context: "Campaign Mission" })
                });

                if (res.ok) {
                    const data = await res.json();
                    setLore(data);
                } else {
                    throw new Error("AI Offline");
                }

            } catch (err) {
                console.warn("Lore Gen Failed", err);
                setLore({
                    name: `Operation: ${['Alpha', 'Beta', 'Gamma'][selectedLevel % 3]}`,
                    theme: "System Failure",
                    prophecy: "Tactical data link severed. Proceed with extreme caution."
                });
            } finally {
                setIsLoadingLore(false);
            }
        };

        fetchLore();
    }, [selectedLevel]);

    const handleDeploy = async () => {
        if (!connection || !selectedLevel) return;
        setIsDeploying(true);

        try {
            // Ideally we pass difficulty to CreateBotMatch
            // For now, CreateBotMatch creates a standard bot game. 
            // We might need to send a message to set difficulty after joining?
            // Or just assume the standard bot match is sufficient for the MVP.

            // Invoke creation
            connection.invoke("CreateBotMatch")
                .then(() => {
                    // MatchCreated event handles the actual redirect usually?
                    // Let's wait for the event in component?
                    // Actually GameHub.CreateBotMatch returns void but Sends "MatchCreated" back to caller.
                })
                .catch(err => {
                    console.error(err);
                    setIsDeploying(false);
                });

            // Listen for quick response
            const matchHandler = (matchId: string) => {
                connection.off("MatchCreated", matchHandler);
                // We can store the expected difficulty in sessionStorage to apply in-game?
                // Or just go play!
                router.push(`/game/${matchId}?campaignLevel=${selectedLevel}`);
            };
            connection.on("MatchCreated", matchHandler);

        } catch (e) {
            console.error(e);
            setIsDeploying(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#020205] text-white font-sans overflow-hidden">
            {/* Background */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_#1a1b4b_0%,_#000000_100%)] opacity-50" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
            </div>

            {/* Header */}
            <div className="relative z-10 p-8 flex justify-between items-center bg-black/40 backdrop-blur border-b border-white/5">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.push('/lobby')} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
                        <ChevronLeft />
                    </button>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-[0.2em] flex items-center gap-2">
                            THE NEBULA CAMPAIGN
                            <span className="bg-purple-600/20 text-purple-400 text-[10px] px-2 py-0.5 rounded border border-purple-500/30">Alpha Protocol</span>
                        </h1>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                        <Trophy size={16} className="text-blue-400" />
                        <span className="text-xs font-bold font-mono">Rank: {unlockedLevel - 1}/5 Complete</span>
                    </div>
                </div>
            </div>

            <main className="relative z-10 container mx-auto p-12 flex h-[calc(100vh-100px)] gap-12">

                {/* Star Map (Left) */}
                <div className="flex-1 relative bg-white/[0.02] border border-white/10 rounded-[2rem] p-8 flex flex-col items-center justify-center">
                    <div className="absolute top-8 left-8 text-xs font-black text-gray-500 uppercase tracking-widest">Sector Map</div>

                    <div className="relative w-full max-w-lg h-[600px] flex flex-col justify-between items-center py-10">
                        {/* Connecting Line */}
                        <div className="absolute left-1/2 top-10 bottom-10 w-1 bg-gradient-to-b from-blue-500/20 via-purple-500/20 to-transparent -translate-x-1/2" />

                        {CAMPAIGN_LEVELS.map((level, index) => {
                            const isUnlocked = level.id <= unlockedLevel;
                            const isCompleted = level.id < unlockedLevel;
                            const isSelected = selectedLevel === level.id;

                            return (
                                <motion.button
                                    key={level.id}
                                    onClick={() => isUnlocked && setSelectedLevel(level.id)}
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: index * 0.1 }}
                                    disabled={!isUnlocked}
                                    className={`
                                        relative z-10 w-24 h-24 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300
                                        ${isSelected ? 'scale-125 border-cyan-400 bg-cyan-950 shadow-[0_0_30px_rgba(34,211,238,0.5)]' :
                                            isCompleted ? 'border-green-500 bg-green-950/50 hover:bg-green-900' :
                                                isUnlocked ? 'border-blue-500 bg-blue-950/50 hover:bg-blue-900 animate-pulse' :
                                                    'border-gray-800 bg-gray-900 cursor-not-allowed grayscale'}
                                    `}
                                >
                                    {isUnlocked ? (
                                        isCompleted ? <Trophy size={32} className="text-green-400" /> : <Star size={32} className={isSelected ? 'text-cyan-400' : 'text-blue-400'} />
                                    ) : (
                                        <Lock size={32} className="text-gray-600" />
                                    )}

                                    {/* Level Label */}
                                    <div className={`absolute left-full ml-6 w-48 text-left ${isSelected ? 'opacity-100 translate-x-0' : 'opacity-50 -translate-x-4'} transition-all`}>
                                        <div className={`text-xs font-black uppercase tracking-wider ${isUnlocked ? 'text-white' : 'text-gray-600'}`}>Level {level.id}</div>
                                        <div className={`text-sm font-bold ${isUnlocked ? 'text-blue-300' : 'text-gray-700'}`}>{level.name}</div>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Briefing Panel (Right) */}
                <div className="w-[400px] flex flex-col gap-6">
                    <AnimatePresence mode="wait">
                        {selectedLevel ? (
                            <motion.div
                                key={selectedLevel}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full flex flex-col"
                            >
                                {/* Briefing Card */}
                                <div className="bg-black/60 backdrop-blur-xl border border-blue-500/30 rounded-[2rem] p-8 flex-1 flex flex-col shadow-2xl relative overflow-hidden">
                                    {/* Decorative Elements */}
                                    <div className="absolute top-0 right-0 p-4 opacity-10"><Cpu size={120} /></div>

                                    <div className="mb-6">
                                        <div className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Mission Briefing</div>
                                        <h2 className="text-3xl font-black text-white uppercase leading-none mb-1">
                                            {isLoadingLore ? <span className="animate-pulse">DECRYPTING...</span> : lore?.name || CAMPAIGN_LEVELS[selectedLevel - 1].name}
                                        </h2>
                                        <div className="w-12 h-1 bg-blue-500 mt-4" />
                                    </div>

                                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                                        {isLoadingLore ? (
                                            <div className="flex flex-col gap-3">
                                                <div className="h-2 bg-white/10 rounded animate-pulse w-full" />
                                                <div className="h-2 bg-white/10 rounded animate-pulse w-3/4" />
                                                <div className="h-2 bg-white/10 rounded animate-pulse w-5/6" />
                                            </div>
                                        ) : (
                                            <>
                                                <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                                                    <p className="text-[10px] text-blue-300 uppercase tracking-widest mb-2 font-bold flex items-center gap-2"><Terminal size={12} /> Intelligence Report</p>
                                                    <p className="text-sm text-gray-300 leading-relaxed italic">"{lore?.theme}"</p>
                                                </div>

                                                <div>
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 font-bold">Objectives</p>
                                                    <ul className="space-y-2">
                                                        <li className="flex items-center gap-3 text-xs text-gray-300 bg-white/5 p-2 rounded-lg">
                                                            <Shield size={14} className="text-red-400" /> Destroy Enemy Commander
                                                        </li>
                                                        <li className="flex items-center gap-3 text-xs text-gray-300 bg-white/5 p-2 rounded-lg">
                                                            <MapIcon size={14} className="text-green-400" /> Capture 50% of Nodes
                                                        </li>
                                                    </ul>
                                                </div>

                                                <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl mt-auto">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className="text-[10px] text-yellow-500 uppercase font-black">Success Reward</span>
                                                        <Trophy size={14} className="text-yellow-500" />
                                                    </div>
                                                    <div className="text-lg font-bold text-white">{CAMPAIGN_LEVELS[selectedLevel - 1].reward}</div>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <button
                                        onClick={handleDeploy}
                                        disabled={isDeploying || isLoadingLore}
                                        className="w-full mt-6 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:cursor-not-allowed text-white uppercase font-black tracking-[0.2em] py-5 rounded-xl shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                    >
                                        {isDeploying ? <RefreshCw className="animate-spin" /> : <Play fill="currentColor" />}
                                        {isDeploying ? "INITIALIZING..." : "INITIATE LAUNCH"}
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-600 font-mono text-xs uppercase tracking-widest border border-white/5 rounded-[2rem] bg-white/[0.02]">
                                Select a Sector to Begin
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
