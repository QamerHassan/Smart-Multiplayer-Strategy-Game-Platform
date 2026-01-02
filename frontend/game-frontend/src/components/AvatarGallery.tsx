"use client";

import { useState } from 'react';
import { Image as ImageIcon, Link as LinkIcon, Check, X, Sparkles } from 'lucide-react';

interface AvatarGalleryProps {
    isOpen: boolean;
    onClose: () => void;
    currentAvatar: string;
    onSelect: (url: string) => void;
}

export default function AvatarGallery({ isOpen, onClose, currentAvatar, onSelect }: AvatarGalleryProps) {
    const [customUrl, setCustomUrl] = useState('');
    const [previewUrl, setPreviewUrl] = useState(currentAvatar);

    if (!isOpen) return null;

    const presets = [
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Aria",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Nova",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Atlas",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Zenith",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Vanguard",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Echo",
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (customUrl) {
            onSelect(customUrl);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-[#0a0a1a] border border-white/10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative">
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-blue-500/5 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <ImageIcon size={20} className="text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black uppercase tracking-widest text-white">Visual Identity</h2>
                            <p className="text-[10px] text-gray-500 font-mono uppercase">Neural Link Sync Engine v4.2</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-gray-400">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Side: Presets */}
                    <div>
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Sparkles size={12} className="text-blue-400" />
                            Neural Presets
                        </h3>
                        <div className="grid grid-cols-4 gap-3">
                            {presets.map((url) => (
                                <button
                                    key={url}
                                    onClick={() => onSelect(url)}
                                    className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all group ${currentAvatar === url ? 'border-blue-500 scale-105 shadow-lg shadow-blue-500/20' : 'border-white/5 hover:border-white/20'
                                        }`}
                                >
                                    <img src={url} alt="Preset" className="w-full h-full object-cover" />
                                    {currentAvatar === url && (
                                        <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                                            <div className="bg-blue-500 text-white p-1 rounded-full border border-white/20">
                                                <Check size={12} />
                                            </div>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right Side: Custom Link */}
                    <div className="flex flex-col">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <LinkIcon size={12} className="text-purple-400" />
                            Secure Neural Link
                        </h3>

                        <div className="flex-1 flex flex-col justify-center gap-6">
                            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative z-10 flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden">
                                        <img src={previewUrl || currentAvatar} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="text-[11px] text-gray-400 uppercase tracking-tighter font-mono">
                                        Previewing Signal...<br />Ready for relay.
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="relative group">
                                    <input
                                        type="url"
                                        placeholder="INPUT_NEURAL_URL..."
                                        value={customUrl}
                                        onChange={(e) => {
                                            setCustomUrl(e.target.value);
                                            setPreviewUrl(e.target.value);
                                        }}
                                        className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-all font-mono"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 opacity-50">
                                        <LinkIcon size={14} />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={!customUrl}
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 py-3 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-blue-600/20 hover:scale-[1.02] active:scale-95 transition-all text-white disabled:opacity-50"
                                >
                                    Establish Link
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Footer Tip */}
                <div className="p-4 bg-white/[0.02] border-t border-white/5 text-center">
                    <span className="text-[9px] text-gray-600 font-mono uppercase tracking-widest">
                        Tip: External images must support public resolution protocol (HTTPS).
                    </span>
                </div>
            </div>
        </div>
    );
}
