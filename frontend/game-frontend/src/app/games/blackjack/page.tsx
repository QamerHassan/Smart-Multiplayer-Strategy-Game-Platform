"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Hand, BadgeDollarSign } from 'lucide-react';

const SUITS = ['♠', '♥', '♦', '♣'];
const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

interface Card {
    suit: string;
    value: string;
    hidden?: boolean;
}

export default function Blackjack() {
    const router = useRouter();
    const [deck, setDeck] = useState<Card[]>([]);
    const [playerHand, setPlayerHand] = useState<Card[]>([]);
    const [dealerHand, setDealerHand] = useState<Card[]>([]);
    const [gameState, setGameState] = useState<'betting' | 'playing' | 'dealerTurn' | 'gameOver'>('betting');
    const [message, setMessage] = useState('');
    const [balance, setBalance] = useState(1000);
    const [currentBet, setCurrentBet] = useState(0);

    const createDeck = () => {
        const newDeck: Card[] = [];
        for (const suit of SUITS) {
            for (const value of VALUES) {
                newDeck.push({ suit, value });
            }
        }
        return newDeck.sort(() => Math.random() - 0.5);
    };

    const dealCard = (currentDeck: Card[]) => {
        const card = currentDeck.pop();
        return { card, newDeck: currentDeck };
    };

    const calculateScore = (hand: Card[]) => {
        let score = 0;
        let aces = 0;
        hand.forEach(card => {
            if (card.hidden) return;
            if (['J', 'Q', 'K'].includes(card.value)) score += 10;
            else if (card.value === 'A') { score += 11; aces += 1; }
            else score += parseInt(card.value);
        });

        while (score > 21 && aces > 0) {
            score -= 10;
            aces -= 1;
        }
        return score;
    };

    const placeBet = (amount: number) => {
        if (balance >= amount) {
            setBalance(b => b - amount);
            setCurrentBet(amount);
            startGame(amount);
        }
    };

    const startGame = (bet: number) => {
        const d = createDeck();
        const pHand = [d.pop()!, d.pop()!];
        const dHand = [d.pop()!, { ...d.pop()!, hidden: true }];

        setDeck(d);
        setPlayerHand(pHand);
        setDealerHand(dHand);
        setGameState('playing');
        setMessage('');

        // Blackjack Check
        if (calculateScore(pHand) === 21) {
            handleGameOver(pHand, dHand, 'blackjack');
        }
    };

    const hit = () => {
        const { card, newDeck } = dealCard([...deck]);
        if (!card) return;

        const newHand = [...playerHand, card];
        setPlayerHand(newHand);
        setDeck(newDeck);

        if (calculateScore(newHand) > 21) {
            handleGameOver(newHand, dealerHand, 'bust');
        }
    };

    const stand = () => {
        setGameState('dealerTurn');
        let dHand = [...dealerHand];
        let currentDeck = [...deck];

        // Reveal hole card
        dHand[1].hidden = false;

        // Dealer Logic (Hit on Soft 17)
        while (calculateScore(dHand) < 17) {
            const { card, newDeck } = dealCard(currentDeck);
            if (!card) break;
            dHand.push(card);
            currentDeck = newDeck;
        }

        setDealerHand(dHand);
        handleGameOver(playerHand, dHand, 'compare');
    };

    const handleGameOver = (pHand: Card[], dHand: Card[], reason: string) => {
        setGameState('gameOver');
        const pScore = calculateScore(pHand);
        const dScore = calculateScore(dHand);

        if (reason === 'bust') {
            setMessage('Busted! Dealer Wins.');
        } else if (reason === 'blackjack') {
            setMessage('BLACKJACK! You Win!');
            setBalance(b => b + (currentBet * 2.5));
        } else {
            if (dScore > 21) {
                setMessage('Dealer Busted! You Win!');
                setBalance(b => b + (currentBet * 2));
            } else if (pScore > dScore) {
                setMessage('You Win!');
                setBalance(b => b + (currentBet * 2));
            } else if (pScore < dScore) {
                setMessage('Dealer Wins.');
            } else {
                setMessage('Push (Tie).');
                setBalance(b => b + currentBet);
            }
        }
    };

    const CardView = ({ card }: { card: Card }) => (
        <div className={`
            w-24 h-36 rounded-lg shadow-xl border-2 border-white/10 flex flex-col items-center justify-center text-3xl font-bold select-none transition-all duration-300
            ${card.hidden ? 'bg-red-800 bg-opacity-80 border-red-900 overflow-hidden' : 'bg-white'}
            ${['♥', '♦'].includes(card.suit) ? 'text-red-500' : 'text-black'}
        `}>
            {card.hidden ? (
                <div className="w-full h-full bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#000_10px,#000_20px)] opacity-20"></div>
            ) : (
                <>
                    <div>{card.value}</div>
                    <div className="text-4xl">{card.suit}</div>
                </>
            )}
        </div>
    );

    return (
        <div className="min-h-screen p-8 flex flex-col items-center bg-[#0f381e] relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-800/20 via-[#0a2614] to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            {/* Dealer Area */}
            <div className="flex flex-col items-center mt-12 mb-20">
                <div className="text-white/50 text-sm uppercase tracking-wider mb-4">Dealer</div>
                <div className="flex gap-4">
                    {dealerHand.map((c, i) => <CardView key={i} card={c} />)}
                </div>
                {gameState === 'gameOver' && <div className="text-white font-mono mt-2">{calculateScore(dealerHand)}</div>}
            </div>

            {/* Message Area */}
            <div className="h-16 flex items-center justify-center mb-8">
                {message && <div className="px-6 py-2 bg-black/50 rounded-full text-xl text-yellow-400 font-bold border border-yellow-400/30 animate-pulse">{message}</div>}
            </div>

            {/* Player Area */}
            <div className="flex flex-col items-center">
                <div className="flex gap-4 mb-4">
                    {playerHand.map((c, i) => <CardView key={i} card={c} />)}
                </div>
                <div className="text-white/50 text-sm uppercase tracking-wider mb-8">Player ({calculateScore(playerHand)})</div>

                {/* Controls */}
                {gameState === 'betting' && (
                    <div className="flex gap-4">
                        {[10, 50, 100, 500].map(amt => (
                            <button
                                key={amt}
                                onClick={() => placeBet(amt)}
                                disabled={balance < amt}
                                className="w-20 h-20 rounded-full bg-yellow-500 border-4 border-yellow-300 text-black font-bold flex items-center justify-center shadow-lg hover:scale-110 disabled:opacity-50 transition-all"
                            >
                                ${amt}
                            </button>
                        ))}
                    </div>
                )}

                {gameState === 'playing' && (
                    <div className="flex gap-6">
                        <button onClick={hit} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold shadow-lg transition-transform hover:-translate-y-1">HIT</button>
                        <button onClick={stand} className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold shadow-lg transition-transform hover:-translate-y-1">STAND</button>
                    </div>
                )}

                {(gameState === 'gameOver') && (
                    <button onClick={() => setGameState('betting')} className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold shadow-lg flex items-center gap-2">
                        <RefreshCw size={20} /> New Round
                    </button>
                )}

                <div className="mt-12 flex items-center gap-2 text-yellow-400 font-mono text-xl bg-black/30 px-6 py-2 rounded-full">
                    <BadgeDollarSign /> {balance}
                </div>
            </div>
        </div>
    );
}
