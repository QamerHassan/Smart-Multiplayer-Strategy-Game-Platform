"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import ThemeToggle from '@/components/ThemeToggle';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await apiFetch('/api/auth/register', {
                method: 'POST',
                auth: false,
                body: JSON.stringify({ username, email, password })
            });

            alert('Registration successful! Please login.');
            router.push('/login');
        } catch (e: any) {
            alert(e.message || 'Registration failed.');
        }
    };


    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative">
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>
            <div className="glass-panel p-10 w-full max-w-md">
                <h1 className="text-4xl font-bold mb-8 text-center text-gradient">Join the Fleet</h1>
                <form onSubmit={handleRegister} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Choose Rank Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Comm-Channel Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Encryption Key</label>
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
                        className="w-full bg-secondary hover:bg-secondary/80 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-secondary/20"
                    >
                        Register Command
                    </button>
                    <div className="text-center text-sm text-gray-500">
                        Already have access? <a href="/login" className="text-primary hover:underline">Login System</a>
                    </div>
                </form>
            </div>
        </div>
    );
}
