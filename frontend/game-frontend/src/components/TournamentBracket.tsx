import React from 'react';
import { TournamentMatch, Tournament } from '@/lib/types';

interface BracketProps {
    tournament: Tournament;
}

export default function TournamentBracket({ tournament }: BracketProps) {
    if (!tournament.matches || tournament.matches.length === 0) {
        return <div className="text-center p-8 text-gray-500">Bracket generation pending...</div>;
    }

    // Organize matches by round
    const rounds: { [key: number]: TournamentMatch[] } = {};
    tournament.matches.forEach(m => {
        if (!rounds[m.roundNumber]) rounds[m.roundNumber] = [];
        rounds[m.roundNumber].push(m);
    });

    const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);

    return (
        <div className="overflow-x-auto pb-8">
            <div className="flex gap-16 min-w-max px-8">
                {roundNumbers.map((round, rIndex) => (
                    <div key={round} className="flex flex-col justify-around gap-8">
                        <div className="text-center uppercase text-xs font-bold text-gray-500 mb-4">
                            Round {round}
                        </div>
                        {rounds[round].sort((a, b) => a.matchOrder - b.matchOrder).map((match) => (
                            <div key={match.id} className="w-64 bg-zinc-900 border border-zinc-700 rounded-lg overflow-hidden shadow-xl relative">
                                {/* Connector Lines Logic would go here in a more complex SVG impl */}

                                {/* Player 1 */}
                                <div className={`flex justify-between items-center p-3 border-b border-zinc-700 ${match.winnerId === match.player1Id && match.winnerId ? 'bg-green-900/20' : ''}`}>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-xs">
                                            {match.player1?.username?.charAt(0) || '?'}
                                        </div>
                                        <span className={`text-sm ${match.player1Id ? 'text-white' : 'text-zinc-500'}`}>
                                            {match.player1?.username || 'TBD'}
                                        </span>
                                    </div>
                                    <span className="font-mono font-bold text-zinc-400">{match.scorePlayer1}</span>
                                </div>

                                {/* Player 2 */}
                                <div className={`flex justify-between items-center p-3 ${match.winnerId === match.player2Id && match.winnerId ? 'bg-green-900/20' : ''}`}>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-xs">
                                            {match.player2?.username?.charAt(0) || '?'}
                                        </div>
                                        <span className={`text-sm ${match.player2Id ? 'text-white' : 'text-zinc-500'}`}>
                                            {match.player2?.username || 'TBD'}
                                        </span>
                                    </div>
                                    <span className="font-mono font-bold text-zinc-400">{match.scorePlayer2}</span>
                                </div>

                                {match.status === 'InProgress' && (
                                    <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
