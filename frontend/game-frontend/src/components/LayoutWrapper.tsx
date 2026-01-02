"use client";

import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAuth = pathname === '/login' || pathname === '/register' || pathname === '/';

    return (
        <>
            <Sidebar />
            <main className={`transition-all duration-300 ${!isAuth ? "pl-20" : ""}`}>
                {children}
            </main>
        </>
    );
}
