"use client";

import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Users, UserPlus, X, Send, ChevronRight, Zap, Shield, Target, UserCheck, UserX } from 'lucide-react';
import useSignalR from '@/hooks/useSignalR';
import { apiFetch } from '@/lib/api';

interface Message {
    sender: string;
    senderAvatar: string;
    content: string;
    channel: string;
    timestamp: string;
}

interface Friend {
    id: string;
    username: string;
    avatarUrl: string;
    level: number;
    rankTier: string;
    status: string;
}

interface FriendRequest {
    id: string;
    requesterUsername: string;
    avatarUrl: string;
    createdAt: string;
}

export default function SocialSidebar() {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'chat' | 'alliance' | 'friends'>('chat');
    const [messages, setMessages] = useState<Message[]>([]);
    const [allianceMessages, setAllianceMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [myAllianceId, setMyAllianceId] = useState<string | null>(null);
    const [friends, setFriends] = useState<Friend[]>([]);
    const [requests, setRequests] = useState<any[]>([]);
    const [searchUser, setSearchUser] = useState('');

    const { connection, isConnected } = useSignalR('/hubs/chat');
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (connection) {
            connection.on('ReceiveGlobalMessage', (msg: Message) => {
                if (msg.channel === 'Global') {
                    setMessages(prev => [...prev.slice(-49), msg]);
                } else if (msg.channel.startsWith('Alliance_')) {
                    setAllianceMessages(prev => [...prev.slice(-49), msg]);
                }
            });

            connection.on('ChatHistory', (history: Message[]) => {
                if (history.length > 0 && history[0].channel === 'Global') {
                    setMessages(history);
                } else if (history.length > 0 && history[0].channel.startsWith('Alliance_')) {
                    setAllianceMessages(history);
                }
            });

            connection.invoke('JoinChannel', 'Global');

            if (myAllianceId) {
                connection.invoke('JoinChannel', `Alliance_${myAllianceId}`);
            }

            return () => {
                connection.off('ReceiveGlobalMessage');
                connection.off('ChatHistory');
            };
        }
    }, [connection, myAllianceId]);

    useEffect(() => {
        if (isOpen) {
            fetchSocialData();
        }
    }, [isOpen]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, allianceMessages, activeTab]);

    const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";

    const fetchSocialData = async () => {
        try {
            const [friendsData, requestsData, meData] = await Promise.all([
                apiFetch('/api/social/friends'),
                apiFetch('/api/social/requests'),
                apiFetch('/api/users/me')
            ]);
            setFriends(friendsData);
            setRequests(requestsData);
            setMyAllianceId(meData.allianceId);
        } catch (error) {
            console.error("Failed to fetch social telemetry:", error);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !connection) return;
        try {
            const channel = activeTab === 'chat' ? 'Global' : `Alliance_${myAllianceId}`;
            await connection.invoke('SendGlobalMessage', channel, newMessage);
            setNewMessage('');
        } catch (error) {
            console.error("Message transmission failed:", error);
        }
    };

    const handleInvite = async () => {
        if (!searchUser.trim()) return;
        try {
            await apiFetch(`/api/social/request/${searchUser}`, { method: 'POST' });
            setSearchUser('');
            alert("Neural link request transmitted to " + searchUser);
        } catch (error) {
            alert("Failed to locate commander: " + searchUser);
        }
    };

    const handleRespond = async (requestId: string, accept: boolean) => {
        try {
            await apiFetch(`/api/social/respond/${requestId}/${accept}`, { method: 'POST' });
            fetchSocialData();
        } catch (error) {
            console.error("Response failed:", error);
        }
    };

    return (
        <>
            {/* Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed right-6 top-1/2 -translate-y-1/2 z-[100] p-4 bg-blue-600/20 border border-blue-500/30 rounded-2xl backdrop-blur-xl hover:bg-blue-600/30 transition-all group"
                >
                    <div className="flex flex-col items-center gap-2">
                        <Users className="text-blue-400 group-hover:scale-110 transition-transform" size={20} />
                        <div className="[writing-mode:vertical-lr] text-[8px] font-black uppercase tracking-widest text-blue-500">Social Terminal</div>
                    </div>
                </button>
            )}

            {/* Sidebar Content */}
            <div className={`
                fixed right-0 top-0 h-full w-[360px] bg-[#050510]/95 border-l border-white/10 z-[100] transition-transform duration-500 backdrop-blur-3xl shadow-[-20px_0_50px_rgba(0,0,0,0.5)]
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}>
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                                <Shield className="text-blue-400" size={16} />
                            </div>
                            <div>
                                <h3 className="text-xs font-black uppercase tracking-widest text-white">Neural Hub</h3>
                                <div className="text-[8px] font-black uppercase tracking-widest text-blue-500 flex items-center gap-1">
                                    <div className={`w-1 h-1 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                                    {isConnected ? 'Nexus Connected' : 'Nexus Standby'}
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                            <X size={18} />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex p-2 bg-black/40 gap-1 overflow-x-auto no-scrollbar">
                        <button
                            onClick={() => setActiveTab('chat')}
                            className={`flex-1 py-3 px-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 min-w-[80px]
                                ${activeTab === 'chat' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-gray-500 hover:text-gray-300'}
                            `}
                        >
                            <MessageSquare size={12} /> GLOBAL
                        </button>
                        {myAllianceId && (
                            <button
                                onClick={() => setActiveTab('alliance')}
                                className={`flex-1 py-3 px-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 min-w-[80px]
                                    ${activeTab === 'alliance' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-gray-500 hover:text-gray-300'}
                                `}
                            >
                                <Shield size={12} /> ALLIANCE
                            </button>
                        )}
                        <button
                            onClick={() => setActiveTab('friends')}
                            className={`flex-1 py-3 px-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 min-w-[80px]
                                ${activeTab === 'friends' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'text-gray-500 hover:text-gray-300'}
                            `}
                        >
                            <Users size={12} /> SQUAD
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 overflow-hidden relative">
                        {activeTab === 'chat' || activeTab === 'alliance' ? (
                            <div className="flex flex-col h-full">
                                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                                    {(activeTab === 'chat' ? messages : allianceMessages).map((msg, i) => (
                                        <div key={i} className={`flex gap-3 group animate-in fade-in slide-in-from-right-2 duration-300`}>
                                            <div className="w-8 h-8 rounded-lg bg-black border border-white/10 shrink-0 overflow-hidden">
                                                <img src={msg.senderAvatar || DEFAULT_AVATAR} alt="Avatar" className="w-full h-full object-cover" />
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-tight">{msg.sender}</span>
                                                    <span className="text-[8px] text-gray-600 font-mono italic">
                                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <div className="text-[11px] text-gray-300 font-medium leading-relaxed bg-white/[0.03] p-2 rounded-lg border border-white/[0.05] group-hover:border-blue-500/20 transition-all">
                                                    {msg.content}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Input */}
                                <div className="p-4 bg-white/[0.02] border-t border-white/10">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                            placeholder="Transmit neural pulse..."
                                            className="w-full bg-black/60 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-[10px] font-bold text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 transition-all"
                                        />
                                        <button
                                            onClick={sendMessage}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-blue-500 hover:text-blue-400 transition-colors"
                                        >
                                            <Send size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col p-6 space-y-6">
                                {/* Search/Invite */}
                                <div className="space-y-3">
                                    <div className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-500">Establish Connection</div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={searchUser}
                                            onChange={(e) => setSearchUser(e.target.value)}
                                            placeholder="Username..."
                                            className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-[10px] font-bold text-white focus:outline-none focus:border-purple-500/50"
                                        />
                                        <button
                                            onClick={handleInvite}
                                            className="p-3 bg-purple-600/20 border border-purple-500/30 rounded-xl text-purple-400 hover:bg-purple-600/30 transition-all"
                                        >
                                            <UserPlus size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* Pending Requests */}
                                {requests.length > 0 && (
                                    <div className="space-y-3">
                                        <div className="text-[8px] font-black uppercase tracking-[0.3em] text-yellow-500">Pending Authorization ({requests.length})</div>
                                        {requests.map(req => (
                                            <div key={req.id} className="flex items-center justify-between p-3 bg-white/[0.03] border border-white/10 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <img src={req.avatarUrl || DEFAULT_AVATAR} className="w-8 h-8 rounded-lg" alt="Avatar" />
                                                    <div className="text-[10px] font-black text-white">{req.requesterUsername}</div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleRespond(req.id, true)} className="p-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 group">
                                                        <UserCheck size={14} className="group-hover:scale-110" />
                                                    </button>
                                                    <button onClick={() => handleRespond(req.id, false)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 group">
                                                        <UserX size={14} className="group-hover:scale-110" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Friends List */}
                                <div className="flex-1 space-y-3 overflow-y-auto no-scrollbar">
                                    <div className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-500">Active Squadron</div>
                                    {friends.length === 0 ? (
                                        <div className="py-12 text-center space-y-4">
                                            <Users className="mx-auto text-gray-800" size={32} />
                                            <div className="text-[9px] font-black uppercase tracking-widest text-gray-600">No active neural links</div>
                                        </div>
                                    ) : (
                                        friends.map(friend => (
                                            <div key={friend.id} className="flex items-center gap-4 p-3 hover:bg-white/[0.03] rounded-xl transition-all group border border-transparent hover:border-white/5">
                                                <div className="relative">
                                                    <img src={friend.avatarUrl || DEFAULT_AVATAR} className="w-10 h-10 rounded-xl border border-white/10" alt="Avatar" />
                                                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#050510] ${friend.status === 'Online' ? 'bg-green-500Shadow shadow-green-500/40' : 'bg-gray-600'}`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight truncate">{friend.username}</div>
                                                    <div className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest">LVL {friend.level} {friend.rankTier}</div>
                                                </div>
                                                <button className="p-2 text-gray-600 hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100">
                                                    <Zap size={14} />
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Backdrop */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90] animate-in fade-in duration-300"
                />
            )}

            <style jsx>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </>
    );
}
