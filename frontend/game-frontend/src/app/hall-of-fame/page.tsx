"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { Trophy, Crown, Medal, ArrowLeft } from 'lucide-react';

interface Champion {
    userId: string;
    username: string;
    avatarUrl: string;
    finalMMR: number;
    rewardTier: string;
}

interface SeasonHistory {
    id: string;
    name: string;
    theme: string;
    endDate: string;
    champions: Champion[];
}

export default function HallOfFamePage() {
    const router = useRouter();
    const [history, setHistory] = useState<SeasonHistory[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch('/api/seasons/hall-of-fame')
            .then(data => setHistory(Array.isArray(data) ? data : []))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen p-8 bg-zinc-950 text-white relative flex flex-col items-center">
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.8),rgba(0,0,0,1)),url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2094&auto=format&fit=crop')] bg-cover bg-center pointer-events-none opacity-20"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-5xl font-black mb-4 tracking-wider text-yellow-500 relative z-10 uppercase flex items-center gap-4">
                <Crown size={48} /> Hall of Fame
            </h1>
            <p className="text-gray-400 mb-12 relative z-10 max-w-2xl text-center font-mono uppercase tracking-widest">
                Eternal Glory to the Commanders of the Past Eras
            </p>

            {loading ? (
                <div className="animate-pulse space-y-8 w-full max-w-4xl relative z-10">
                    {[1, 2].map(i => <div key={i} className="h-64 bg-white/5 rounded-xl"></div>)}
                </div>
            ) : history.length === 0 ? (
                <div className="glass-panel p-12 text-center border-white/10 rounded-2xl relative z-10">
                    <Trophy size={64} className="text-white/20 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-500">No History Recorded</h2>
                    <p className="text-gray-600">The first era has yet to conclude.</p>
                </div>
            ) : (
                <div className="space-y-12 w-full max-w-5xl relative z-10">
                    {history.map((season) => (
                        <div key={season.id} className="relative">
                            <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500 via-transparent to-transparent"></div>

                            <div className="mb-6 ml-6">
                                <h2 className="text-3xl font-bold text-white mb-1">{season.name}</h2>
                                <div className="flex items-center gap-4 text-sm text-gray-400 font-mono">
                                    <span className="text-yellow-500 uppercase tracking-widest">{season.theme}</span>
                                    <span>//</span>
                                    <span>Concluded: {new Date(season.endDate).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 ml-6">
                                {season.champions.map((champ, index) => (
                                    <div key={champ.userId} className={`glass-panel p-6 rounded-xl border flex flex-col items-center text-center relative overflow-hidden group hover:scale-105 transition-transform duration-300 ${index === 0
                                        ? 'bg-yellow-900/10 border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.1)]'
                                        : index === 1
                                            ? 'bg-zinc-800/20 border-zinc-400/30'
                                            : 'bg-orange-800/10 border-orange-700/30'
                                        }`}>

                                        <div className="absolute top-4 right-4 text-6xl font-black opacity-10 font-mono select-none">
                                            #{index + 1}
                                        </div>

                                        <div className={`w-20 h-20 rounded-full mb-4 p-1 bg-gradient-to-br ${index === 0 ? 'from-yellow-400 to-yellow-600' : index === 1 ? 'from-zinc-300 to-zinc-500' : 'from-orange-600 to-orange-800'
                                            }`}>
                                            <div className="w-full h-full rounded-full overflow-hidden bg-black">
                                                <img src={champ.avatarUrl} alt={champ.username} className="w-full h-full object-cover" />
                                            </div>
                                        </div>

                                        {index === 0 && <Crown className="text-yellow-400 mb-2 animate-bounce" size={24} />}

                                        <h3 className="text-xl font-bold text-white mb-1">{champ.username}</h3>
                                        <div className="px-3 py-1 bg-white/5 rounded text-xs font-mono text-gray-300 mb-4">
                                            MMR: {champ.finalMMR}
                                        </div>

                                        <div className={`text-xs uppercase font-bold tracking-widest ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-zinc-400' : 'text-orange-600'
                                            }`}>
                                            {champ.rewardTier} Commander
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
