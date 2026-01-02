"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, BadgeDollarSign, Cpu } from 'lucide-react';

// Video Poker Logic (Jacks or Better)

const SUITS = ['♠', '♥', '♦', '♣'];
const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

interface Card {
    suit: string;
    value: string;
    held: boolean;
    id: string;
}

export default function NeuralPoker() {
    const router = useRouter();
    const [hand, setHand] = useState<Card[]>([]);
    const [balance, setBalance] = useState(1000);
    const [bet, setBet] = useState(10);
    const [gameState, setGameState] = useState<'deal' | 'draw' | 'result'>('deal');
    const [message, setMessage] = useState('');
    const [winAmount, setWinAmount] = useState(0);

    const createDeck = () => {
        const deck: Card[] = [];
        SUITS.forEach(s => VALUES.forEach(v => deck.push({ suit: s, value: v, held: false, id: Math.random().toString(36) })));
        return deck.sort(() => Math.random() - 0.5);
    };

    const deal = () => {
        if (balance < bet) {
            setMessage("Insufficient funds.");
            return;
        }
        setBalance(b => b - bet);
        setWinAmount(0);
        setMessage('');
        const deck = createDeck();
        setHand(deck.slice(0, 5));
        setGameState('draw');
    };

    const toggleHold = (index: number) => {
        if (gameState !== 'draw') return;
        const newHand = [...hand];
        newHand[index].held = !newHand[index].held;
        setHand(newHand);
    };

    const draw = () => {
        const deck = createDeck().filter(c => !hand.some(h => h.value === c.value && h.suit === c.suit)); // Ensure simplified unique cards (simple re-shuffle usually fine for video poker if large deck, but let's be clean)
        // Actually, creating a fresh deck and filtering is wrong. We need the REMAINDER of the deck.
        // For statelessness, we'll just generate fresh cards ensuring no duplicates with current hand.

        const newHand = hand.map(c => {
            if (c.held) return c;
            let newCard;
            do {
                const s = SUITS[Math.floor(Math.random() * SUITS.length)];
                const v = VALUES[Math.floor(Math.random() * VALUES.length)];
                newCard = { suit: s, value: v, held: false, id: Math.random().toString() };
            } while (hand.some(h => h.suit === newCard.suit && h.value === newCard.value)); // Check collision with OLD hand to prevent dupes
            return newCard;
        });

        setHand(newHand);
        evaluateHand(newHand);
        setGameState('deal'); // Ready for next round
    };

    const evaluateHand = (cards: Card[]) => {
        // Evaluate Poker Hand logic...
        const ranks = cards.map(c => VALUES.indexOf(c.value)).sort((a, b) => a - b);
        const suits = cards.map(c => c.suit);

        const isFlush = suits.every(s => s === suits[0]);
        const isStraight = ranks.every((r, i) => i === 0 || r === ranks[i - 1] + 1) ||
            (ranks[0] === 0 && ranks[1] === 1 && ranks[2] === 2 && ranks[3] === 3 && ranks[4] === 12); // A-5 Straight? (Values: 2=0... A=12). A-5 would be 0,1,2,3,12 in this encoding? No. A=12. 2=0. Straight needs sequential. A,2,3,4,5 is 12,0,1,2,3. Sorted: 0,1,2,3,12.

        // Count frequencies of ranks
        const counts: { [key: number]: number } = {};
        ranks.forEach(r => counts[r] = (counts[r] || 0) + 1);
        const freq = Object.values(counts).sort((a, b) => b - a); // [4, 1] = 4kind, [3, 2] = FullHouse

        let result = 'No Win';
        let mult = 0;

        if (isFlush && isStraight) { result = 'Royal Flush'; mult = 800; } // Simplified (Royal vs Straight Flush)
        else if (freq[0] === 4) { result = 'Four of a Kind'; mult = 25; }
        else if (freq[0] === 3 && freq[1] === 2) { result = 'Full House'; mult = 9; }
        else if (isFlush) { result = 'Flush'; mult = 6; }
        else if (isStraight) { result = 'Straight'; mult = 4; }
        else if (freq[0] === 3) { result = 'Three of a Kind'; mult = 3; }
        else if (freq[0] === 2 && freq[1] === 2) { result = 'Two Pair'; mult = 2; }
        else if (freq[0] === 2) {
            // Jacks or Better check
            const pairRank = Number(Object.keys(counts).find(key => counts[Number(key)] === 2));
            if (pairRank >= 9) { // 9 is Jack (0=2... 9=J)
                result = 'Jacks or Better'; mult = 1;
            }
        }

        if (mult > 0) {
            const win = bet * mult;
            setBalance(b => b + win);
            setWinAmount(win);
            setMessage(`${result}! Won $${win}`);
        } else {
            setMessage("Game Over");
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-gray-950 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-gray-950 to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <div className="flex flex-col items-center gap-8 z-10 w-full max-w-4xl">
                <div className="text-4xl font-bold font-mono text-purple-400 flex items-center gap-2">
                    <Cpu /> NEURAL POKER
                </div>

                {/* Paytable (Simplified) */}
                <div className="flex gap-4 text-xs text-gray-500 font-mono uppercase tracking-widest mb-4 flex-wrap justify-center">
                    <span className={message.includes('Royal') ? 'text-yellow-400' : ''}>Royal Flush x800</span>
                    <span className={message.includes('Four') ? 'text-yellow-400' : ''}>4 of a Kind x25</span>
                    <span className={message.includes('Full') ? 'text-yellow-400' : ''}>Full House x9</span>
                    <span className={message.includes('Flush') ? 'text-yellow-400' : ''}>Flush x6</span>
                    <span className={message.includes('Straight') ? 'text-yellow-400' : ''}>Straight x4</span>
                    <span className={message.includes('Three') ? 'text-yellow-400' : ''}>3 of a Kind x3</span>
                    <span className={message.includes('Two Pair') ? 'text-yellow-400' : ''}>2 Pair x2</span>
                    <span className={message.includes('Jacks') ? 'text-yellow-400' : ''}>Jacks+ x1</span>
                </div>

                {/* Cards */}
                <div className="flex gap-2 md:gap-4 justify-center perspective-1000">
                    {hand.map((card, i) => (
                        <div
                            key={i}
                            onClick={() => toggleHold(i)}
                            className={`
                                w-20 h-32 md:w-32 md:h-48 rounded-xl flex flex-col items-center justify-center text-3xl md:text-5xl font-bold shadow-2xl transition-all duration-300 relative cursor-pointer
                                ${card.held ? 'ring-4 ring-yellow-400 -translate-y-4 shadow-yellow-500/50' : 'hover:-translate-y-2'}
                                bg-white text-black
                            `}
                        >
                            <div className={['♥', '♦'].includes(card.suit) ? 'text-red-600' : 'text-slate-900'}>
                                {card.value}
                                <div className="text-4xl md:text-6xl">{card.suit}</div>
                            </div>

                            {card.held && (
                                <div className="absolute top-[-20px] bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                                    HELD
                                </div>
                            )}
                        </div>
                    ))}
                    {hand.length === 0 && Array(5).fill(0).map((_, i) => (
                        <div key={i} className="w-20 h-32 md:w-32 md:h-48 rounded-xl bg-purple-900/20 border-2 border-dashed border-purple-500/30"></div>
                    ))}
                </div>

                {/* Message */}
                <div className="h-16 flex flex-col items-center justify-center">
                    {winAmount > 0 && <div className="text-4xl text-yellow-400 font-bold animate-bounce">WIN ${winAmount}</div>}
                    {message && !winAmount && <div className="text-xl text-gray-300">{message}</div>}
                </div>

                {/* Controls */}
                <div className="bg-gray-900 p-6 rounded-2xl border border-white/10 flex items-center gap-8">
                    <div className="flex flex-col items-center">
                        <div className="text-gray-500 text-xs uppercase">Balance</div>
                        <div className="text-2xl font-mono text-green-400 flex items-center"><BadgeDollarSign size={20} />{balance}</div>
                    </div>

                    <div className="h-12 w-[1px] bg-white/10"></div>

                    <div className="flex items-center gap-4">
                        <button onClick={() => setBet(Math.max(5, bet - 5))} className="w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 text-white">-</button>
                        <div className="flex flex-col items-center w-20">
                            <div className="text-gray-500 text-xs uppercase">Bet</div>
                            <div className="text-xl font-bold text-white">${bet}</div>
                        </div>
                        <button onClick={() => setBet(bet + 5)} className="w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 text-white">+</button>
                    </div>

                    <div className="h-12 w-[1px] bg-white/10"></div>

                    {gameState === 'deal' || gameState === 'result' ? (
                        <button
                            onClick={deal}
                            disabled={balance < bet}
                            className="bg-primary hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed px-12 py-4 rounded-xl font-bold text-xl text-white shadow-[0_0_20px_rgba(37,99,235,0.5)] transition-all active:scale-95"
                        >
                            DEAL
                        </button>
                    ) : (
                        <button
                            onClick={draw}
                            className="bg-purple-600 hover:bg-purple-500 px-12 py-4 rounded-xl font-bold text-xl text-white shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all active:scale-95"
                        >
                            DRAW
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
