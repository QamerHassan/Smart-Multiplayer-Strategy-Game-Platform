"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import ThemeToggle from '@/components/ThemeToggle';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = await apiFetch('/api/auth/login', {
                method: 'POST',
                auth: false,
                body: JSON.stringify({ username, password })
            });

            localStorage.setItem('token', data.token);
            alert(`Welcome ${data.username}!`);
            router.push('/lobby');
        } catch (e: any) {
            alert(e.message || 'Login failed - Invalid username or password. Please check your credentials.');
        }
    };


    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative">
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>
            <div className="glass-panel p-10 w-full max-w-md animate-glow">
                <h1 className="text-4xl font-bold mb-8 text-center text-gradient">System Access</h1>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Commander Identifier</label>
                        <input
                            type="text"
                            className="form-input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Security Hash</label>
                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-primary/20"
                    >
                        Authenticate
                    </button>
                    <div className="text-center text-sm text-gray-500">
                        New commander? <a href="/register" className="text-secondary hover:underline">Register Fleet</a>
                    </div>
                </form>
            </div>
        </div>
    );
}
