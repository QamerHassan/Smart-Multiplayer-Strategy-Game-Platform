"use client";

import { Check, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle';

const plans = [
    {
        name: "Basic",
        price: "$0",
        description: "Standard entry for recreational commanders.",
        features: ["Access to all basic games", "Standard leaderboard entry", "Community chat"],
        buttonText: "Current Plan",
        color: "blue",
        tier: "Basic"
    },
    {
        name: "Pro",
        price: "$9.99",
        description: "Advanced tools for serious strategists.",
        features: ["All Basic features", "AI Game analysis", "Custom Avatar icons", "Early access to new games"],
        buttonText: "Upgrade to Pro",
        color: "purple",
        tier: "Pro"
    },
    {
        name: "Ultimate",
        price: "$24.99",
        description: "The pinnacle of orbital supremacy.",
        features: ["All Pro features", "Private match hosting", "Exclusive seasonal rewards", "Developer Discord access"],
        buttonText: "Go Ultimate",
        color: "amber",
        tier: "Ultimate"
    }
];

export default function PricingPage() {
    const router = useRouter();

    const handleSelectPlan = (tier: string) => {
        if (tier === 'Basic') return;
        router.push(`/payment?tier=${tier}`);
    };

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

            <div className="text-center mb-16 mt-12">
                <h1 className="text-5xl font-bold text-gradient mb-4 uppercase tracking-tighter">Command Subscription</h1>
                <p className="text-gray-500 font-mono text-sm">Select your tier of operational capacity.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
                {plans.map((plan) => (
                    <div
                        key={plan.name}
                        className={`p-8 rounded-2xl border-2 bg-muted/20 backdrop-blur-md flex flex-col h-full transition-all duration-300 hover:scale-105 ${plan.name === 'Pro' ? 'border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.2)]' : 'border-white/5'
                            }`}
                    >
                        <div className="mb-6">
                            <h2 className={`text-2xl font-bold uppercase mb-2 ${plan.color === 'blue' ? 'text-blue-400' :
                                    plan.color === 'purple' ? 'text-purple-400' : 'text-amber-400'
                                }`}>{plan.name}</h2>
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-black">{plan.price}</span>
                                <span className="text-gray-500 text-sm">/month</span>
                            </div>
                            <p className="mt-4 text-gray-400 text-sm leading-relaxed">{plan.description}</p>
                        </div>

                        <div className="space-y-4 mb-8 flex-grow">
                            {plan.features.map((feature) => (
                                <div key={feature} className="flex items-start gap-3 text-sm">
                                    <Check className="text-green-500 shrink-0" size={18} />
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => handleSelectPlan(plan.tier)}
                            disabled={plan.tier === 'Basic'}
                            className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all ${plan.tier === 'Basic'
                                    ? 'bg-muted text-gray-500 cursor-not-allowed'
                                    : plan.color === 'purple'
                                        ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                                        : 'bg-foreground text-background hover:opacity-90'
                                }`}
                        >
                            {plan.buttonText}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
