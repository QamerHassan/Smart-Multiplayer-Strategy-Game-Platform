"use client";

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CreditCard, ShieldCheck, Zap } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import ThemeToggle from '@/components/ThemeToggle';

function PaymentContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tier = searchParams.get('tier') || 'Pro';

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        cardNumber: '',
        expiry: '',
        cvc: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await apiFetch('/api/payments/checkout', {
                method: 'POST',
                body: JSON.stringify({
                    tier,
                    ...formData
                })
            });

            setSuccess(true);
            setTimeout(() => {
                router.push('/dashboard');
            }, 2000);
        } catch (error: any) {
            alert(error.message || "Payment Authorization Failed.");
        } finally {
            setLoading(false);
        }
    };


    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6 animate-bounce">
                    <ShieldCheck size={40} className="text-green-500" />
                </div>
                <h2 className="text-3xl font-bold mb-2">Transaction Authorized</h2>
                <p className="text-gray-500 font-mono">Upgrading clearance levels... Redirecting to tactical dashboard.</p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md">
            <div className="bg-muted/20 backdrop-blur-md rounded-2xl border border-white/5 p-8 shadow-2xl">
                <div className="flex items-center gap-4 mb-8 p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
                    <div className="p-3 bg-purple-500 rounded-lg text-white">
                        <Zap size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold uppercase tracking-wider">{tier} Clearance</h3>
                        <p className="text-sm text-purple-400 font-mono">Upgrade in Progress</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Card Credentials</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="0000 0000 0000 0000"
                                className="w-full bg-background border border-white/10 rounded-lg py-3 pl-10 pr-4 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                                onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Expiry</label>
                            <input
                                required
                                type="text"
                                placeholder="MM/YY"
                                className="w-full bg-background border border-white/10 rounded-lg py-3 px-4 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                                onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Security Code</label>
                            <input
                                required
                                type="text"
                                placeholder="CVC"
                                className="w-full bg-background border border-white/10 rounded-lg py-3 px-4 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                                onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-foreground text-background rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2"
                    >
                        {loading ? "Processing..." : "Authorize Transaction"}
                    </button>

                    <p className="text-center text-[10px] text-gray-600 uppercase tracking-tighter">
                        Encrypted SSL tunnel established. Secure transmission active.
                    </p>
                </form>
            </div>
        </div>
    );
}

export default function PaymentPage() {
    const router = useRouter();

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
                <h1 className="text-5xl font-bold text-gradient mb-2 uppercase tracking-tighter">Secure Uplink</h1>
                <p className="text-gray-500 font-mono text-sm">Payment Gateway Protocol v2.4</p>
            </div>

            <Suspense fallback={<div>Establishing Secure Connection...</div>}>
                <PaymentContent />
            </Suspense>
        </div>
    );
}
