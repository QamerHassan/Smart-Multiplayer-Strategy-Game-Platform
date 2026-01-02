"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import * as signalR from '@microsoft/signalr';
import {
    Send,
    Globe,
    Users,
    ArrowLeft,
    MessageSquare,
    Shield,
    Circle,
    Trophy,
    Star,
    Zap,
    Lock,
    Eye,
    Bell
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

interface ChatMessage {
    id: string;
    sender: string;
    senderAvatar: string;
    content: string;
    channel: string;
    timestamp: string;
    isMention?: boolean;
}

interface GalacticEvent {
    id: string;
    title: string;
    content: string;
    type: 'Success' | 'Warning' | 'Danger' | 'Info';
    timestamp: string;
}

interface ActiveUser {
    username: string;
    avatar: string;
    status: 'online' | 'busy' | 'away';
    rank: string;
    badges: string[];
}

export default function GlobalChat() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [tickerEvents, setTickerEvents] = useState<GalacticEvent[]>([]);
    const [input, setInput] = useState('');
    const [channel, setChannel] = useState('Global');
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const [username, setUsername] = useState<string | null>(null);
    const [myAvatar, setMyAvatar] = useState<string>('');
    const [whisperTarget, setWhisperTarget] = useState<string | null>(null);

    const scrollRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    // Mock active users with achievement badges
    const [activeUsers] = useState<ActiveUser[]>([
        { username: 'Alpha_Zero', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alpha', status: 'online', rank: 'Diamond', badges: ['Elite', 'OG'] },
        { username: 'Nebula_Queen', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Queen', status: 'busy', rank: 'Platinum', badges: ['Tactician'] },
        { username: 'Star_Walker', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Star', status: 'online', rank: 'Gold', badges: ['Explorer'] },
    ]);

    // 1. Connection Management (Started once on mount)
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const name = payload.unique_name || payload.name || "Commander";
            setUsername(name);
            setMyAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`);
        } catch (e) {
            console.warn("Token error (quiet):", e);

        }

        // Custom logger to suppress known transient errors
        const customLogger = {
            log: (logLevel: signalR.LogLevel, message: string) => {
                if (message.includes("stopped during negotiation")) return;
                switch (logLevel) {
                    case signalR.LogLevel.Error: console.error(message); break;
                    case signalR.LogLevel.Warning: console.warn(message); break;
                    case signalR.LogLevel.Information: console.info(message); break;
                    default: console.log(message);
                }
            }
        };

        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5110';

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(`${baseUrl}/hubs/chat`, {
                accessTokenFactory: () => localStorage.getItem('token') || ''
            })
            .withAutomaticReconnect()
            .configureLogging(customLogger)
            .build();


        // Register Global Listeners
        newConnection.on("ReceiveGlobalMessage", (msg: ChatMessage, hasMention: boolean) => {
            setMessages(prev => {
                if (prev.some(m => m.id === msg.id)) return prev;
                return [...prev, { ...msg, isMention: hasMention }];
            });
        });

        newConnection.on("ReceivePrivateMessage", (sender: string, content: string, time: string) => {
            const whisperMsg: ChatMessage = {
                id: Math.random().toString(),
                sender: `WHISPER from ${sender}`,
                senderAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${sender}`,
                content: content,
                channel: 'Private',
                timestamp: time
            };
            setMessages(prev => [...prev, whisperMsg]);
        });

        newConnection.on("ReceiveGalacticEvent", (evt: GalacticEvent) => {
            setTickerEvents(prev => [evt, ...prev].slice(0, 10));
        });

        newConnection.on("ChatHistory", (history: ChatMessage[]) => {
            setMessages(history);
        });

        let isMounted = true;
        let isConnecting = false;

        const startConnection = async () => {
            if (isConnecting || newConnection.state !== signalR.HubConnectionState.Disconnected) return;
            isConnecting = true;

            try {
                await newConnection.start();
                if (!isMounted) {
                    await newConnection.stop();
                    return;
                }
                console.log("📡 Chat Hub Authenticated");
                setConnection(newConnection);
            } catch (err: any) {
                if (isMounted && !err.message?.includes("stopped during negotiation")) {
                    console.warn("📡 Chat Connection Error (quiet)", err);
                }
            } finally {

                isConnecting = false;
            }
        };

        startConnection();

        return () => {
            isMounted = false;
            const gracefulStop = async () => {
                if (newConnection.state !== signalR.HubConnectionState.Disconnected) {
                    try {
                        await newConnection.stop();
                    } catch { /* Suppress unmount errors */ }
                }
            };
            gracefulStop();
        };
    }, [router]);

    // 2. Channel Management (Runs when connection is ready or channel changes)
    useEffect(() => {
        if (!connection || connection.state !== signalR.HubConnectionState.Connected) return;

        console.log(`Switching to channel: ${channel}`);
        connection.invoke("JoinChannel", channel)
            .catch(err => console.warn("JoinChannel error (quiet)", err));


    }, [connection, channel]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !connection) return;

        try {
            if (whisperTarget) {
                await connection.invoke("SendPrivateMessage", whisperTarget, input);
            } else {
                await connection.invoke("SendGlobalMessage", channel, input);
            }
            setInput('');
        } catch (err) {
            console.warn("Send message error (quiet):", err);
        }

    };

    const getRankIcon = (rank: string) => {
        switch (rank) {
            case 'Diamond': return <Trophy size={12} className="text-cyan-400" />;
            case 'Platinum': return <Star size={12} className="text-purple-400" />;
            case 'Gold': return <Zap size={12} className="text-yellow-400" />;
            default: return <Shield size={12} className="text-gray-400" />;
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#050510] text-gray-100 font-sans overflow-hidden">
            {/* Live Galactic Ticker */}
            <div className="h-8 bg-blue-600/20 border-b border-white/5 flex items-center overflow-hidden whitespace-nowrap relative z-30">
                <div className="flex items-center gap-4 bg-blue-600 px-4 py-1 skew-x-[-20deg] ml-[-10px] relative z-10 shadow-[5px_0_15px_rgba(0,0,0,0.5)]">
                    <span className="skew-x-[20deg] text-[10px] font-black uppercase tracking-widest text-white">Live Feed</span>
                </div>
                <div className="flex-1 flex gap-12 animate-marquee items-center pl-8">
                    {tickerEvents.length > 0 ? tickerEvents.map(evt => (
                        <div key={evt.id} className="flex items-center gap-2 group cursor-default">
                            <span className={`text-[10px] font-bold uppercase transition-colors ${evt.type === 'Warning' ? 'text-yellow-400' : evt.type === 'Success' ? 'text-green-400' : 'text-blue-400'
                                }`}>{evt.title}:</span>
                            <span className="text-[10px] text-gray-300 group-hover:text-white transition-colors uppercase tracking-tight">{evt.content}</span>
                        </div>
                    )) : (
                        <div className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">SCANNING SECTORS for anomalous activity... SIGNAL_STRENGTH: 98%... COMMAND_NODE: ONLINE...</div>
                    )}
                </div>
            </div>

            {/* Premium Header */}
            <header className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-20">
                <div className="flex items-center gap-6">
                    <button onClick={() => router.push('/lobby')} className="group flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs font-bold uppercase tracking-widest">Back</span>
                    </button>
                    <div className="h-4 w-[1px] bg-white/10" />
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <MessageSquare size={20} className="text-blue-400" />
                        </div>
                        <div>
                            <h1 className="text-sm font-black uppercase tracking-[0.2em] text-white">Comm-Center</h1>
                            <div className="flex items-center gap-2 text-[10px] text-blue-500/60 font-mono">
                                <Circle size={6} fill="currentColor" className="animate-pulse" />
                                {channel.toUpperCase() === 'PRIVATE' ? 'STEALTH_LINK ACTIVE' : 'BROADCAST_BEAM STABLE'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <ThemeToggle />
                    {myAvatar && (
                        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                            <img src={myAvatar} alt="Me" className="w-6 h-6 rounded-full bg-blue-900/40" />
                            <span className="text-[11px] font-bold text-gray-300">{username}</span>
                        </div>
                    )}
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden relative">
                {/* Visual Background Element */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px]" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/5 rounded-full blur-[120px]" />
                </div>

                {/* Left Sidebar - Channels & Avatar Preview */}
                <aside className="w-72 border-r border-white/5 bg-black/20 flex flex-col z-10 shrink-0">
                    <div className="p-6">
                        <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-6">Navigation</h2>
                        <div className="space-y-1">
                            <button
                                onClick={() => { setChannel('Global'); setWhisperTarget(null); }}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group ${channel === 'Global' && !whisperTarget ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'hover:bg-white/5 text-gray-400'}`}
                            >
                                <Globe size={18} className={channel === 'Global' ? '' : 'group-hover:text-blue-400'} />
                                <span className="text-sm font-bold">General World</span>
                            </button>
                            <button
                                onClick={() => { setChannel('Team:Alpha'); setWhisperTarget(null); }}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group ${channel.startsWith('Team') ? 'bg-purple-600 text-white shadow-xl shadow-purple-600/20' : 'hover:bg-white/5 text-gray-400'}`}
                            >
                                <Users size={18} className={channel.startsWith('Team') ? '' : 'group-hover:text-purple-400'} />
                                <span className="text-sm font-bold">Tactical Squad</span>
                            </button>
                            {whisperTarget && (
                                <button
                                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-red-600/20 text-red-400 border border-red-500/20 shadow-lg animate-pulse"
                                >
                                    <Lock size={18} />
                                    <span className="text-sm font-bold">Whisper: {whisperTarget}</span>
                                    <span onClick={() => setWhisperTarget(null)} className="ml-auto hover:text-white">×</span>
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 p-6 border-t border-white/5 overflow-y-auto scrollbar-hide">
                        <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-6">Active Commanders</h2>
                        <div className="space-y-6">
                            {activeUsers.map((user) => (
                                <div
                                    key={user.username}
                                    onClick={() => setWhisperTarget(user.username)}
                                    className="flex items-center gap-3 group cursor-pointer"
                                >
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-transparent p-[1px] group-hover:from-blue-500/40 transition-all">
                                            <div className="w-full h-full rounded-xl bg-black/60 flex items-center justify-center overflow-hidden">
                                                <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                                            </div>
                                        </div>
                                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-black ${user.status === 'online' ? 'bg-green-500' : user.status === 'busy' ? 'bg-red-500' : 'bg-yellow-500'
                                            }`} />
                                    </div>
                                    <div className="min-w-0 pr-2">
                                        <div className="text-[13px] font-bold truncate group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                                            {user.username}
                                            {user.badges.includes('Elite') && <Star size={10} className="text-yellow-500 fill-yellow-500/20" />}
                                        </div>
                                        <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                                            {getRankIcon(user.rank)}
                                            {user.rank}
                                        </div>
                                    </div>
                                    <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Eye size={12} className="text-blue-500/60" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 mt-auto">
                        <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full" />
                            <div className="flex items-center gap-2 mb-1">
                                <Bell size={12} className="text-blue-400" />
                                <h3 className="text-[11px] font-black uppercase text-blue-400">Notifications</h3>
                            </div>
                            <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
                                Use "@username" to ping. Click a commander for Stealth Whisper mode.
                            </p>
                        </div>
                    </div>
                </aside>

                {/* Main Chat Feed */}
                <main className="flex-1 flex flex-col bg-black/40 backdrop-blur-sm z-10 border-x border-white/5 shadow-2xl overflow-hidden">
                    <div className="flex-1 overflow-y-auto px-6 md:px-12 py-8 space-y-8 scrollbar-hide">
                        {messages.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center opacity-10">
                                <MessageSquare size={80} className="mb-6" />
                                <p className="text-xl font-bold uppercase tracking-widest">Awaiting Signals</p>
                                <p className="text-sm font-mono mt-2 italic">Broadcast initialized...</p>
                            </div>
                        )}

                        {messages
                            .filter(m => m.channel === channel || m.channel === 'Private')
                            .map((msg, idx) => {
                                const isMe = msg.sender === username;
                                const isWhisper = msg.sender.startsWith('WHISPER');
                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex items-end gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both ${isMe ? 'flex-row-reverse' : ''}`}
                                        style={{ animationDelay: `${idx * 20}ms` }}
                                    >
                                        {/* Avatar Box */}
                                        <div className="shrink-0 mb-1">
                                            <div className={`w-10 h-10 rounded-2xl p-[1px] bg-gradient-to-br ${isMe ? 'from-blue-500/50 to-purple-600/50' : isWhisper ? 'from-red-500/50 to-orange-600/50' : 'from-white/10 to-transparent shadow-lg shadow-black/40'}`}>
                                                <div className="w-full h-full rounded-[14px] bg-black/60 flex items-center justify-center overflow-hidden">
                                                    {msg.senderAvatar ? (
                                                        <img src={msg.senderAvatar} alt={msg.sender} className="w-full h-full object-cover scale-110" />
                                                    ) : (
                                                        <div className="w-full h-full bg-blue-500/10 flex items-center justify-center text-[10px] font-bold text-blue-400 uppercase">
                                                            {msg.sender[0]}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Message Body */}
                                        <div className={`flex flex-col max-w-[75%] ${isMe ? 'items-end' : 'items-start'}`}>
                                            <div className={`flex items-center gap-2 mb-1.5 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                                                <span className={`text-[10px] font-black uppercase tracking-wider ${isWhisper ? 'text-red-400' : 'text-gray-300'}`}>{msg.sender}</span>
                                                <span className="text-[9px] text-gray-500 tabular-nums">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>

                                            <div className={`px-4 py-3 text-sm leading-relaxed shadow-xl relative overflow-hidden ${isMe
                                                ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl rounded-tr-none'
                                                : isWhisper
                                                    ? 'bg-red-950/40 border border-red-500/30 text-red-100 rounded-2xl rounded-tl-none backdrop-blur-md'
                                                    : 'bg-white/5 border border-white/10 text-gray-200 rounded-2xl rounded-tl-none backdrop-blur-md'
                                                } ${msg.isMention ? 'ring-2 ring-yellow-500/50 shadow-[0_0_20px_rgba(234,179,8,0.2)]' : ''}`}>
                                                {/* Mention Glow */}
                                                {msg.isMention && <div className="absolute inset-0 bg-yellow-500/5 animate-pulse pointer-events-none" />}
                                                {msg.content}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        <div ref={scrollRef} />
                    </div>

                    {/* Enhanced Input Area */}
                    <div className="p-6 md:p-8 border-t border-white/5 bg-black/40 backdrop-blur-xl">
                        <form onSubmit={sendMessage} className="relative group max-w-4xl mx-auto">
                            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur opacity-25 group-focus-within:opacity-100 transition-opacity" />
                            <div className={`relative flex bg-[#0d0d1a] border rounded-2xl transition-all shadow-2xl ${whisperTarget ? 'border-red-500/40 shadow-red-500/5' : 'border-white/10 focus-within:border-blue-500/50'}`}>
                                {whisperTarget && (
                                    <div className="flex items-center px-4 border-r border-red-500/20 text-red-500/80 uppercase text-[10px] font-black tracking-widest gap-2 bg-red-500/5">
                                        <Lock size={12} />
                                        Secret
                                    </div>
                                )}
                                <input
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder={whisperTarget ? `Direct signal to ${whisperTarget}...` : `Secure signal to ${channel.toUpperCase()}...`}
                                    className="flex-1 bg-transparent border-none p-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-0"
                                />
                                <button
                                    type="submit"
                                    className="p-4"
                                    disabled={!input.trim()}
                                >
                                    <div className={`${whisperTarget ? 'bg-red-600 shadow-red-600/20' : 'bg-blue-600 shadow-blue-600/20'} hover:scale-110 text-white p-2.5 rounded-xl transition-all shadow-lg active:scale-95`}>
                                        <Send size={18} />
                                    </div>
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>

            {/* Global Chat Animations */}
            <style jsx global>{`
                @keyframes marquee {
                    0% { transform: translateX(100%); }
                    100% { transform: translateX(-100%); }
                }
                .animate-marquee {
                    animation: marquee 30s linear infinite;
                    display: inline-flex;
                }
                .animate-marquee:hover {
                    animation-play-state: paused;
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
