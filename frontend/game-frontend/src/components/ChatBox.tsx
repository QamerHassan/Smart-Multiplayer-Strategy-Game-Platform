import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, X, Minus } from 'lucide-react';
import { HubConnection } from '@microsoft/signalr';

interface Message {
    sender: string;
    text: string;
    timestamp: string;
}

interface ChatBoxProps {
    connection: HubConnection | null;
    matchId: string;
    username: string;
}

import { apiFetch } from '@/lib/api';

export default function ChatBox({ connection, matchId, username }: ChatBoxProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!connection || !matchId) return;

        const fetchMessages = async () => {
            try {
                const data = await apiFetch(`/api/games/${matchId}/chat`);
                setMessages(data);
            } catch (err) {
                console.error("History fetch failed", err);
            }
        };

        fetchMessages();


        connection.on("ReceiveMessage", (sender: string, text: string, timestamp: string) => {
            setMessages(prev => [...prev, { sender, text, timestamp }]);
        });

        return () => {
            connection.off("ReceiveMessage");
        };
    }, [connection, matchId]);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !connection) return;

        try {
            await connection.invoke("SendMessage", matchId, newMessage);
            setNewMessage('');
        } catch (err) {
            console.error("Failed to send message", err);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 right-4 bg-primary text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform z-40 animate-bounce"
            >
                <MessageSquare size={24} />
            </button>
        );
    }

    return (
        <div className="fixed bottom-4 right-4 w-80 h-96 bg-black/80 backdrop-blur border border-white/20 rounded-lg flex flex-col shadow-2xl z-40">
            {/* Header */}
            <div className="flex justify-between items-center p-3 border-b border-white/10 bg-white/5">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                    <MessageSquare size={16} /> Comms Link
                </span>
                <div className="flex gap-2">
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                        <Minus size={16} />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 pointer-events-auto">
                {messages.map((msg, i) => {
                    const isMe = msg.sender === username;
                    return (
                        <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${isMe
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : 'bg-white/10 text-gray-200 rounded-bl-none'
                                }`}>
                                <span className={`block text-[10px] font-bold mb-1 opacity-70 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                                    {msg.sender.substring(0, 10)}
                                </span>
                                {msg.text}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 border-t border-white/10 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Transmission..."
                    className="flex-1 bg-black/50 border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-primary hover:bg-primary/80 text-white p-2 rounded disabled:opacity-50 transition-colors"
                >
                    <Send size={16} />
                </button>
            </form>
        </div>
    );
}
