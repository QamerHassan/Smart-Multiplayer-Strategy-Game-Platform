"use client";

import { useState, useRef, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { Bot, Send, User, Sparkles, X } from 'lucide-react';

interface ChatMessage {
    id: string;
    sender: 'user' | 'ai';
    text: string;
    timestamp: Date;
}

export default function StrategyCoach() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'init',
            sender: 'ai',
            text: "Commander, I am your tactical advisor. Query me regarding your recent performance or strategy.",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            sender: 'user',
            text: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const data = await apiFetch('/api/tactical-intel/strategy-advisor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg.text })
            });

            const aiMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: data.response || "Communication intercepted. Try again.",
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMsg]);
        } catch (err: any) {
            console.error(err);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                sender: 'ai',
                text: `⚠️ Error: ${err.message || "Unknown Failure"}`,
                timestamp: new Date()
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-all duration-300 ${isOpen ? 'rotate-90 bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:scale-110'
                    }`}
            >
                {isOpen ? <X className="text-white" /> : <Bot className="text-white" />}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-96 h-[500px] flex flex-col glass-panel rounded-2xl border border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300 overflow-hidden">

                    {/* Header */}
                    <div className="p-4 bg-white/5 border-b border-white/10 flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-lg">
                            <Sparkles className="text-indigo-400" size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white">Tac-AI Advisor</h3>
                            <div className="flex items-center gap-2 text-xs text-green-400">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                Online
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map(msg => (
                            <div key={msg.id} className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'ai' ? 'bg-indigo-600 shadow-lg shadow-indigo-500/30' : 'bg-zinc-600'
                                    }`}>
                                    {msg.sender === 'ai' ? <Bot size={16} className="text-white" /> : <User size={16} className="text-white" />}
                                </div>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === 'user'
                                    ? 'bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-tr-none shadow-md'
                                    : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-none backdrop-blur-sm'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                                    <Bot size={16} className="text-white" />
                                </div>
                                <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-100"></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-200"></div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Questions */}
                    {messages.length === 1 && !loading && (
                        <div className="px-4 pb-4 flex flex-col gap-2">
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest pl-1">Suggested Protocols:</p>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "Analyze my recent performance",
                                    "What is my biggest weakness?",
                                    "Give me tactical advice"
                                ].map((q, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setInput(q)}
                                        className="text-[11px] bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-indigo-300 hover:bg-indigo-500/20 hover:border-indigo-500/30 transition-all"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Input */}
                    <div className="p-4 bg-white/5 border-t border-white/10">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                                placeholder="Ask for advice..."
                                className="w-full bg-black/30 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                            />
                            <button
                                onClick={sendMessage}
                                disabled={!input.trim() || loading}
                                className="absolute right-2 top-2 p-1.5 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>

                </div>
            )}
        </>
    );
}
