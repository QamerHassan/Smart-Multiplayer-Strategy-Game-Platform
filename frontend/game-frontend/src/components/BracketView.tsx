"use client";

import React from 'react';
import { User, Swords, Zap, Shield, Trophy } from 'lucide-react';

interface BracketMatch {
    id: string;
    roundNumber: number;
    matchOrder: number;
    isCompleted: boolean;
    player1: { id: string; username: string; avatarUrl: string } | null;
    player2: { id: string; username: string; avatarUrl: string } | null;
    winner: { id: string; username: string } | null;
    gameMatchId: string | null;
}

interface BracketViewProps {
    matches: BracketMatch[];
    participantsCount: number;
}

export default function BracketView({ matches, participantsCount }: BracketViewProps) {
    const totalRounds = Math.ceil(Math.log2(participantsCount || 16));

    // Group matches by round
    const rounds = Array.from({ length: totalRounds }, (_, i) => {
        const roundNum = i + 1;
        return matches.filter(m => m.roundNumber === roundNum).sort((a, b) => a.matchOrder - b.matchOrder);
    });

    return (
        <div className="flex gap-16 overflow-x-auto pb-12 pt-8 no-scrollbar px-10">
            {rounds.map((roundMatches, roundIdx) => (
                <div key={roundIdx} className="flex flex-col justify-around min-w-[280px]">
                    <div className="text-[10px] font-black text-blue-500/60 uppercase tracking-[0.5em] mb-8 text-center bg-blue-500/5 py-2 rounded-full border border-blue-500/10">
                        {roundIdx === totalRounds - 1 ? 'Championship' :
                            roundIdx === totalRounds - 2 ? 'Semi-Finals' :
                                `Round ${roundIdx + 1}`}
                    </div>

                    <div className="space-y-12">
                        {roundMatches.map((match, matchIdx) => (
                            <div key={match.id} className="relative group">
                                {/* Match Card */}
                                <div className={`
                                    w-full bg-[#0a0a20]/80 border rounded-2xl overflow-hidden transition-all duration-500
                                    ${match.isCompleted ? 'border-white/10' : 'border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.1)]'}
                                    group-hover:border-blue-500/50 group-hover:bg-[#0f0f30]
                                `}>
                                    {/* Player 1 */}
                                    <div className={`p-4 flex items-center justify-between border-b border-white/5 ${match.winner?.id === match.player1?.id ? 'bg-blue-500/5' : ''}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-black border border-white/10 flex items-center justify-center overflow-hidden">
                                                {match.player1 ? (
                                                    <img src={match.player1.avatarUrl} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <User size={14} className="text-gray-700" />
                                                )}
                                            </div>
                                            <span className={`text-[11px] font-black uppercase tracking-tight ${match.player1 ? 'text-white' : 'text-gray-700 italic'}`}>
                                                {match.player1?.username || "TBD"}
                                            </span>
                                        </div>
                                        {match.winner?.id === match.player1?.id && <Trophy size={12} className="text-yellow-500" />}
                                    </div>

                                    {/* VS Divider */}
                                    <div className="absolute right-[-14px] top-1/2 -translate-y-1/2 w-7 h-7 bg-[#050510] border border-white/10 rounded-full flex items-center justify-center z-10">
                                        <Swords size={10} className="text-gray-500" />
                                    </div>

                                    {/* Player 2 */}
                                    <div className={`p-4 flex items-center justify-between ${match.winner?.id === match.player2?.id ? 'bg-blue-500/5' : ''}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-black border border-white/10 flex items-center justify-center overflow-hidden">
                                                {match.player2 ? (
                                                    <img src={match.player2.avatarUrl} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <User size={14} className="text-gray-700" />
                                                )}
                                            </div>
                                            <span className={`text-[11px] font-black uppercase tracking-tight ${match.player2 ? 'text-white' : 'text-gray-700 italic'}`}>
                                                {match.player2?.username || "TBD"}
                                            </span>
                                        </div>
                                        {match.winner?.id === match.player2?.id && <Trophy size={12} className="text-yellow-500" />}
                                    </div>

                                    {/* Action Bar */}
                                    {!match.isCompleted && match.player1 && match.player2 && (
                                        <div className="bg-blue-600/10 py-1.5 px-4 text-center">
                                            <div className="text-[8px] font-black text-blue-400 uppercase tracking-widest animate-pulse flex items-center justify-center gap-2">
                                                <Zap size={10} /> Live Simulation
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Connector lines to next round */}
                                {roundIdx < totalRounds - 1 && (
                                    <div className="absolute top-1/2 -right-8 w-8 h-[2px] bg-white/10 pointer-events-none" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
