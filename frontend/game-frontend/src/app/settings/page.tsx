"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Mail, Link as LinkIcon, Camera, Save } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import ThemeToggle from '@/components/ThemeToggle';

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        bio: '',
        avatarUrl: '',
        twitterHandle: '',
        discordId: ''
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const data = await apiFetch('/api/users/me');
                setUser(data);
                setFormData({
                    bio: data.bio || '',
                    avatarUrl: data.avatarUrl || '',
                    twitterHandle: data.twitterHandle || '',
                    discordId: data.discordId || ''
                });
            } catch (error) {
                console.warn("Failed to fetch user (quiet):", error);
            }
        };
        fetchUser();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await apiFetch('/api/users/profile', {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            alert("Profile synchronized successfully!");
        } catch (error: any) {
            alert(error.message || "Update failed.");
        } finally {
            setLoading(false);
        }
    };


    if (!user) return <div className="min-h-screen flex items-center justify-center font-mono">Loading User Profile...</div>;

    return (
        <div className="min-h-screen p-8 flex flex-col items-center relative text-foreground">
            <button
                onClick={() => router.back()}
                className="absolute top-8 left-8 text-foreground flex items-center gap-2 hover:text-blue-500 transition-colors"
            >
                <ArrowLeft /> Back
            </button>

            <div className="absolute top-8 right-8">
                <ThemeToggle />
            </div>

            <div className="text-center mb-12 mt-12">
                <h1 className="text-5xl font-bold text-gradient mb-2 uppercase tracking-tighter">Command Settings</h1>
                <p className="text-gray-500 font-mono text-sm">Configure your personal battle identifier.</p>
            </div>

            <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-8 bg-muted/20 backdrop-blur-md p-10 rounded-3xl border border-white/5 shadow-2xl">
                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                    <div className="relative group">
                        <img
                            src={formData.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"}
                            alt="Avatar"
                            className="w-32 h-32 rounded-2xl border-2 border-primary/20 object-cover shadow-lg"
                        />
                        <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Camera className="text-white" size={24} />
                        </div>
                    </div>

                    <div className="flex-grow space-y-2">
                        <h2 className="text-2xl font-bold">{user.username}</h2>
                        <p className="text-gray-500 font-mono text-sm uppercase tracking-widest">{user.rankTier} Commander • Level {user.level}</p>
                        <p className="text-xs text-blue-400 font-mono italic">Sector Clearance: {user.role}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500">Avatar URL</label>
                        <div className="relative">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input
                                type="text"
                                value={formData.avatarUrl}
                                onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                                className="w-full bg-background border border-white/10 rounded-lg py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                                placeholder="https://..."
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500">Twitter Handle</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">@</span>
                            <input
                                type="text"
                                value={formData.twitterHandle}
                                onChange={(e) => setFormData({ ...formData, twitterHandle: e.target.value })}
                                className="w-full bg-background border border-white/10 rounded-lg py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                                placeholder="username"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500">Commander Bio</label>
                        <textarea
                            value={formData.bio}
                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                            className="w-full bg-background border border-white/10 rounded-lg py-3 px-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm min-h-[100px] resize-none"
                            placeholder="Tell the galaxy about yourself..."
                        />
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-8 py-3 bg-foreground text-background rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center gap-2 group"
                    >
                        <Save size={18} className="group-hover:scale-110 transition-transform" />
                        {loading ? "Syncing..." : "Commit Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
}
