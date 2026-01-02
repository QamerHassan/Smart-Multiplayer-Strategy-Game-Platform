"use client";

import { Home, Trophy, BarChart2, Shield, LogOut, Settings, CreditCard } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();

    // Hide sidebar on auth pages
    if (pathname === '/login' || pathname === '/register' || pathname === '/') return null;

    const navItems = [
        { icon: Home, label: 'Lobby', path: '/lobby' },
        { icon: BarChart2, label: 'Dashboard', path: '/dashboard' },
        { icon: Trophy, label: 'Leaderboard', path: '/leaderboard' },
        { icon: Shield, label: 'Admin', path: '/admin' },
        { icon: Settings, label: 'Settings', path: '/settings' },
        { icon: CreditCard, label: 'Pricing', path: '/pricing' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/login');
    };

    return (
        <div className="fixed left-0 top-0 h-full w-20 bg-black/40 backdrop-blur-xl border-r border-white/5 flex flex-col items-center py-8 z-50">
            <div className="mb-8 p-3 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.5)] cursor-pointer hover:scale-105 transition-transform" onClick={() => router.push('/lobby')}>
                <div className="text-white font-bold text-lg">N</div>
            </div>

            <div className="flex-1 space-y-4 w-full px-3">
                {navItems.map((item, idx) => {
                    const isActive = pathname === item.path;
                    return (
                        <button
                            key={idx}
                            onClick={() => router.push(item.path)}
                            className={`w-full flex items-center justify-center p-3 rounded-xl transition-all relative group ${isActive ? 'bg-white/10 text-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <item.icon size={24} />
                            {isActive && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                            )}

                            {/* Tooltip */}
                            <div className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10 z-50">
                                {item.label}
                            </div>
                        </button>
                    );
                })}
            </div>

            <button
                onClick={handleLogout}
                className="p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all group relative"
            >
                <LogOut size={24} />
                <div className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10 z-50">
                    Logout
                </div>
            </button>
        </div>
    );
}
