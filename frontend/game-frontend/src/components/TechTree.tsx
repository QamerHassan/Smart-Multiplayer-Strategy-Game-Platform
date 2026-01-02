"use client";

import { motion } from 'framer-motion';
import { Zap, Shield, Activity, Lock, Unlock, Check } from 'lucide-react';

interface Tech {
    id: string;
    name: string;
    description: string;
    cost: number;
    icon: any;
    prereq?: string;
}

const TECHS: Tech[] = [
    { id: 'speed_1', name: 'Hyperdrive I', description: 'Fleet Speed +20%', cost: 100, icon: Zap },
    { id: 'defense_1', name: 'Shields I', description: 'Node Defense +20%', cost: 150, icon: Shield },
    { id: 'growth_1', name: 'Replicators I', description: 'Growth Rate +30%', cost: 200, icon: Activity },
];

interface TechTreeProps {
    isOpen: boolean;
    onClose: () => void;
    researchPoints: number;
    unlockedTechs: string[];
    onResearch: (techId: string) => void;
}

export default function TechTree({ isOpen, onClose, researchPoints, unlockedTechs, onResearch }: TechTreeProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl h-[80vh] bg-gray-900/90 border border-white/10 rounded-2xl overflow-hidden flex flex-col"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/20">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <Activity className="text-blue-400" />
                            Research Laboratory
                        </h2>
                        <p className="text-gray-400 text-sm">Unlock advanced technologies to dominate the galaxy.</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-full">
                            <span className="text-blue-300 font-bold text-lg">{Math.floor(researchPoints)}</span>
                            <span className="text-xs text-blue-400 uppercase tracking-widest">RP</span>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
                    </div>
                </div>

                {/* Tree Content */}
                <div className="flex-1 p-8 overflow-y-auto relative bg-[url('/grid.svg')]">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {TECHS.map((tech) => {
                            const isUnlocked = unlockedTechs.includes(tech.id);
                            const canAfford = researchPoints >= tech.cost;
                            const Icon = tech.icon;

                            return (
                                <motion.div
                                    key={tech.id}
                                    whileHover={{ scale: 1.02 }}
                                    className={`relative p-6 rounded-xl border-2 transition-all ${isUnlocked
                                            ? 'bg-blue-500/10 border-blue-500/50'
                                            : canAfford
                                                ? 'bg-gray-800/80 border-gray-600 hover:border-white/50 cursor-pointer'
                                                : 'bg-black/40 border-gray-800 opacity-60'
                                        }`}
                                    onClick={() => {
                                        if (!isUnlocked && canAfford) onResearch(tech.id);
                                    }}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-lg ${isUnlocked ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                                            <Icon size={24} />
                                        </div>
                                        {isUnlocked ? (
                                            <div className="flex items-center gap-1 text-green-400 text-xs font-bold border border-green-500/30 px-2 py-1 rounded">
                                                <Check size={12} /> ACQUIRED
                                            </div>
                                        ) : (
                                            <div className={`text-sm font-mono ${canAfford ? 'text-white' : 'text-red-400'}`}>
                                                {tech.cost} RP
                                            </div>
                                        )}
                                    </div>

                                    <h3 className={`text-lg font-bold mb-1 ${isUnlocked ? 'text-blue-300' : 'text-gray-200'}`}>
                                        {tech.name}
                                    </h3>
                                    <p className="text-sm text-gray-400">{tech.description}</p>

                                    {!isUnlocked && canAfford && (
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/60 transition-opacity rounded-xl">
                                            <span className="bg-blue-600 text-white px-4 py-2 rounded-full font-bold shadow-lg shadow-blue-500/50">
                                                Research
                                            </span>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
