"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Shield,
    Users,
    Activity,
    Settings,
    Lock,
    Unlock,
    RefreshCcw,
    Zap,
    ArrowLeft,
    TrendingUp,
    BarChart3,
    Map as MapIcon
} from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';
import { apiFetch } from '@/lib/api';


interface User {
    id: string;
    username: string;
    email: string;
    role: string;
    totalMatches: number;
    totalWins: number;
    level: number;
    createdAt: string;
}

interface Match {
    id: string;
    status: string;
    startTime: string;
    players: any[];
}

interface Map {
    id: string;
    name: string;
    isActive: boolean;
    createdAt: string;
}


export default function AdminDashboard() {
    const [users, setUsers] = useState<User[]>([]);
    const [matches, setMatches] = useState<Match[]>([]);
    const [maps, setMaps] = useState<Map[]>([]);
    const [activeTab, setActiveTab] = useState<'users' | 'matches' | 'balance' | 'maps'>('users');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    // Game Balance State
    const [balance, setBalance] = useState({
        growthRateMultiplier: 1.0,
        baseNodeStrength: 50
    });

    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Verify Admin Access
                const authCheck = await apiFetch('/api/admin/check');
                if (!authCheck) {
                    router.push('/lobby');
                    return;
                }

                // Initial load successful, we can show the UI now
                setLoading(false);

                // Parallel fetch with individual error handling
                const [usersRes, matchesRes, mapsRes] = await Promise.allSettled([
                    apiFetch('/api/admin/users'),
                    apiFetch('/api/admin/matches'),
                    apiFetch('/api/admin/maps')
                ]);

                if (usersRes.status === 'fulfilled') setUsers(usersRes.value);
                else console.warn("Users fetch failed:", usersRes.reason);

                if (matchesRes.status === 'fulfilled') setMatches(matchesRes.value);
                else console.warn("Matches fetch failed:", matchesRes.reason);

                if (mapsRes.status === 'fulfilled') setMaps(mapsRes.value);
                else console.warn("Maps fetch failed:", mapsRes.reason);

            } catch (err: any) {
                console.warn("Admin auth check failed:", err);
                if (err.message.includes("403")) {
                    setError("ACCESS DENIED: Insufficient Command Clearance Level (Admin Role Required).");
                } else if (err.message.includes("401")) {
                    router.push('/login');
                } else {
                    setError(`Tactical Interface Error: ${err.message || "Failed to initialize Command Terminal"}`);
                }
                setLoading(false);
            }
        };



        fetchData();
    }, [router]);

    const handleBan = async (userId: string) => {
        try {
            await apiFetch(`/api/admin/users/${userId}/ban`, {
                method: 'POST'
            });
            setUsers(users.map(u => u.id === userId ? { ...u, role: 'Banned' } : u));
        } catch (err) {
            console.warn("Ban user error (quiet):", err);
        }
    };


    const updateBalance = async () => {
        try {
            await apiFetch('/api/admin/settings/balance', {
                method: 'POST',
                body: JSON.stringify(balance)
            });
            alert("Game mechanics updated across all shards.");
        } catch (err) {
            console.warn("Update balance error (quiet):", err);
        }
    };


    const startSeason = async () => {
        const name = prompt("Enter Season Designation (e.g. Nebula-1)");
        if (!name) return;

        try {
            await apiFetch(`/api/admin/seasons/start?name=${encodeURIComponent(name)}`, {
                method: 'POST'
            });
            alert(`Galactic Season ${name} initialized. All player stats reset.`);
            window.location.reload();
        } catch (err) {
            console.warn("Start season error (quiet):", err);
        }
    };

    const generateMap = async () => {
        const name = prompt("Enter Map Name (e.g. Orion-Nebula)");
        if (!name) return;
        try {
            const newMap = await apiFetch(`/api/admin/maps/generate?name=${encodeURIComponent(name)}`, {
                method: 'POST'
            });
            setMaps([newMap, ...maps]);
        } catch (err) {
            console.warn("Generate map error (quiet):", err);
        }
    };

    const activateMap = async (mapId: string) => {
        try {
            await apiFetch(`/api/admin/maps/${mapId}/activate`, {
                method: 'POST'
            });
            setMaps(maps.map(m => ({ ...m, isActive: m.id === mapId })));
        } catch (err) {
            console.warn("Activate map error (quiet):", err);
        }
    };





    if (loading) return <div className="h-screen bg-[#050510] flex items-center justify-center text-blue-400 font-mono animate-pulse">ESTABLISHING SECURE ADMIN LINK...</div>;
    if (error) return <div className="h-screen bg-[#050510] flex items-center justify-center text-red-500 font-mono italic">{error}</div>;

    return (
        <div className="min-h-screen bg-[#050510] text-gray-200 font-sans selection:bg-blue-500/30">
            {/* Cyber Header */}
            <header className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <button onClick={() => router.push('/lobby')} className="group flex items-center gap-2 text-gray-500 hover:text-white transition-colors">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Exit Terminal</span>
                    </button>
                    <div className="h-4 w-[1px] bg-white/10" />
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500/10 rounded-lg">
                            <Shield size={20} className="text-red-500" />
                        </div>
                        <div>
                            <h1 className="text-sm font-black uppercase tracking-[0.25em] text-white">Central Command</h1>
                            <div className="flex items-center gap-2 text-[9px] text-red-500/60 font-mono">
                                <Activity size={8} className="animate-pulse" /> SYSTEM: ADMIN_ROOT | UPTIME: {matches.length > 0 ? 'OPTIMAL' : 'IDLE'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <ThemeToggle />
                    <div className="bg-red-500/10 border border-red-500/20 px-4 py-1.5 rounded-full flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                        <span className="text-[10px] font-bold text-red-400 uppercase tracking-tighter">Live Monitor</span>
                    </div>
                </div>
            </header>

            <div className="flex max-w-[1600px] mx-auto p-8 gap-8">
                {/* Sidebar Navigation */}
                <aside className="w-64 space-y-2">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all ${activeTab === 'users' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-white/5 hover:bg-white/10 text-gray-400'}`}
                    >
                        <Users size={18} />
                        <span className="text-sm font-bold uppercase tracking-wider">Player Meta</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('matches')}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all ${activeTab === 'matches' ? 'bg-purple-600 text-white shadow-xl shadow-purple-600/20' : 'bg-white/5 hover:bg-white/10 text-gray-400'}`}
                    >
                        <Activity size={18} />
                        <span className="text-sm font-bold uppercase tracking-wider">Match Feed</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('balance')}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all ${activeTab === 'balance' ? 'bg-amber-600 text-white shadow-xl shadow-amber-600/20' : 'bg-white/5 hover:bg-white/10 text-gray-400'}`}
                    >
                        <Settings size={18} />
                        <span className="text-sm font-bold uppercase tracking-wider">Balance Engine</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('maps')}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all ${activeTab === 'maps' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-white/5 hover:bg-white/10 text-gray-400'}`}
                    >
                        <MapIcon size={18} />
                        <span className="text-sm font-bold uppercase tracking-wider">Map Registry</span>
                    </button>


                    <div className="pt-8">
                        <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4 px-4">Operations</h3>
                        <button
                            onClick={startSeason}
                            className="w-full flex items-center gap-4 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 transition-all"
                        >
                            <RefreshCcw size={18} />
                            <span className="text-sm font-bold uppercase tracking-wider">New Season</span>
                        </button>
                        <button
                            onClick={generateMap}
                            className="w-full mt-2 flex items-center gap-4 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all"
                        >
                            <Zap size={18} />
                            <span className="text-sm font-bold uppercase tracking-wider">Procedural Map</span>
                        </button>
                    </div>

                </aside>

                {/* Main Content Area */}
                <main className="flex-1 min-w-0">
                    <div className="bg-black/40 backdrop-blur-sm border border-white/5 rounded-3xl overflow-hidden shadow-2xl">

                        {/* Tab Content: Users */}
                        {activeTab === 'users' && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="p-6 border-b border-white/5 bg-white/5 flex justify-between items-center">
                                    <h2 className="text-xl font-bold flex items-center gap-3">
                                        <Users className="text-blue-400" /> Player Identity Registry
                                    </h2>
                                    <div className="text-[10px] font-mono text-gray-500">{users.length} Records Found</div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="text-[10px] uppercase font-black text-gray-500 bg-white/5">
                                            <tr>
                                                <th className="px-6 py-4">Commander</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4">Combat Log</th>
                                                <th className="px-6 py-4">Level</th>
                                                <th className="px-6 py-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {users.map(user => (
                                                <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-gray-200">{user.username}</span>
                                                            <span className="text-[10px] text-gray-500 font-mono">{user.email}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${user.role === 'Admin' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                                                            user.role === 'Banned' ? 'bg-gray-800 text-gray-500 border-gray-700' :
                                                                'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                                            }`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-xs">
                                                        <span className="text-green-400">{user.totalWins}W</span> / <span className="text-gray-400">{user.totalMatches}T</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <TrendingUp size={12} className="text-amber-400" />
                                                            <span className="font-bold font-mono text-sm">{user.level}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {user.role !== 'Admin' && user.role !== 'Banned' && (
                                                            <button
                                                                onClick={() => handleBan(user.id)}
                                                                className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                                                title="Ban User"
                                                            >
                                                                <Lock size={16} />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Tab Content: Matches */}
                        {activeTab === 'matches' && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="p-6 border-b border-white/5 bg-white/5">
                                    <h2 className="text-xl font-bold flex items-center gap-3">
                                        <Activity className="text-purple-400" /> Strategic Match Stream
                                    </h2>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {matches.map(match => (
                                        <div key={match.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-purple-500/50 transition-all">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-gray-500 font-mono mb-1">STREAMS_ID: {match.id.substring(0, 8)}</span>
                                                    <span className={`text-[10px] font-black uppercase ${match.status === 'Active' ? 'text-green-400 animate-pulse' : 'text-gray-400'}`}>
                                                        {match.status}
                                                    </span>
                                                </div>
                                                <div className="h-8 w-8 bg-purple-500/10 rounded flex items-center justify-center text-purple-400">
                                                    <BarChart3 size={16} />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="flex -space-x-2">
                                                    {[1, 2].map(i => (
                                                        <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/20" />
                                                    ))}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    {match.players?.length || 0} Participants Synchronized
                                                </div>
                                            </div>
                                            <div className="mt-4 pt-4 border-t border-white/5 text-[10px] text-gray-500 font-mono">
                                                START_TIME: {new Date(match.startTime).toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tab Content: Balance */}
                        {activeTab === 'balance' && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300 p-8 max-w-2xl mx-auto">
                                <div className="text-center mb-12">
                                    <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-2">Physics Calibration</h2>
                                    <p className="text-gray-500 text-sm">Fine-tune the galactic constants for real-time strategy shards.</p>
                                </div>

                                <div className="space-y-12">
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-end">
                                            <label className="text-xs font-bold text-blue-400 uppercase tracking-widest">Growth Rate Multiplier</label>
                                            <span className="text-2xl font-mono text-white">{balance.growthRateMultiplier.toFixed(1)}x</span>
                                        </div>
                                        <input
                                            type="range" min="0.1" max="5.0" step="0.1"
                                            value={balance.growthRateMultiplier}
                                            onChange={(e) => setBalance({ ...balance, growthRateMultiplier: parseFloat(e.target.value) })}
                                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                        />
                                        <p className="text-[10px] text-gray-500 italic">Adjusts how fast fleets reproduce at occupied nodes. DEFAULT: 1.0</p>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex justify-between items-end">
                                            <label className="text-xs font-bold text-amber-400 uppercase tracking-widest">Base Defense Strength</label>
                                            <span className="text-2xl font-mono text-white">{balance.baseNodeStrength}</span>
                                        </div>
                                        <input
                                            type="range" min="5" max="250" step="5"
                                            value={balance.baseNodeStrength}
                                            onChange={(e) => setBalance({ ...balance, baseNodeStrength: parseInt(e.target.value) })}
                                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                        <p className="text-[10px] text-gray-500 italic">Starting strength of neutral or newly captured nodes. DEFAULT: 50</p>
                                    </div>

                                    <button
                                        onClick={updateBalance}
                                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-black uppercase tracking-widest py-4 rounded-2xl shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                    >
                                        <Zap size={20} fill="currentColor" /> Apply Physical Constants
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Tab Content: Maps */}
                        {activeTab === 'maps' && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="p-6 border-b border-white/5 bg-white/5 flex justify-between items-center">
                                    <h2 className="text-xl font-bold flex items-center gap-3">
                                        <MapIcon className="text-indigo-400" /> Strategic Map Assets
                                    </h2>
                                    <button
                                        onClick={generateMap}
                                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase px-4 py-2 rounded-lg transition-all"
                                    >
                                        NEW_SECTOR_GEN
                                    </button>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {maps.map(map => (
                                        <div key={map.id} className={`p-6 rounded-3xl border transition-all ${map.isActive ? 'bg-indigo-600/10 border-indigo-500 shadow-xl shadow-indigo-600/10' : 'bg-white/5 border-white/10 hover:border-white/20'}`}>
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-gray-500 font-mono mb-1">ID: {map.id.substring(0, 8)}</span>
                                                    <h3 className="font-black text-white uppercase tracking-tight">{map.name}</h3>
                                                </div>
                                                <div className={`w-3 h-3 rounded-full ${map.isActive ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-gray-800'}`} />
                                            </div>

                                            <div className="flex items-center gap-2 mb-6">
                                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${map.isActive ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-500'}`}>
                                                    {map.isActive ? 'DEPLOYED' : 'STANDBY'}
                                                </span>
                                                <span className="text-[9px] text-gray-500 font-mono italic">
                                                    GEN: {new Date(map.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>

                                            {!map.isActive && (
                                                <button
                                                    onClick={() => activateMap(map.id)}
                                                    className="w-full py-3 bg-white/5 hover:bg-indigo-600 text-gray-400 hover:text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5 hover:border-indigo-500 transition-all"
                                                >
                                                    Activate for Matches
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}


                    </div>

                    {/* Bottom Status Bar */}
                    <div className="mt-8 flex justify-between items-center px-4">
                        <div className="flex gap-4">
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                                <span className="text-[10px] font-black text-gray-600 uppercase">Gateway_4: online</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                                <span className="text-[10px] font-black text-gray-600 uppercase">DB_SYNC: stable</span>
                            </div>
                        </div>
                        <div className="text-[9px] font-mono text-gray-600 uppercase tracking-tighter">
                            AES-256 Connection Secured via Command_Node_Alpha
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
