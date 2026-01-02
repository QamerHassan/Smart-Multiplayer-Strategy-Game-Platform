"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';

// Simplified Solitaire (Klondike-ish for Mini-Game)
// Full Klondike logic is quite extensive (drag/drop, stacks, etc).
// We'll implement a functional version where you click to move cards automatically if possible.

const SUITS = ['♠', '♥', '♦', '♣'];
const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

interface Card {
    suit: string;
    value: string;
    faceUp: boolean;
    id: string; // Unique ID for key
}

export default function Solitaire() {
    const router = useRouter();
    const [deck, setDeck] = useState<Card[]>([]);
    const [piles, setPiles] = useState<Card[][]>(Array(7).fill([]));
    const [foundations, setFoundations] = useState<Card[][]>(Array(4).fill([]));
    const [drawPile, setDrawPile] = useState<Card[]>([]);
    const [discardPile, setDiscardPile] = useState<Card[]>([]);
    const [score, setScore] = useState(0);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Create Shuffled Deck
        let newDeck: Card[] = [];
        SUITS.forEach(s => VALUES.forEach(v => newDeck.push({ suit: s, value: v, faceUp: false, id: `${v}${s}` })));
        newDeck = newDeck.sort(() => Math.random() - 0.5);

        // Deal to Tableau
        const newPiles: Card[][] = Array(7).fill([]).map(() => []);
        for (let i = 0; i < 7; i++) {
            for (let j = 0; j <= i; j++) {
                const card = newDeck.pop();
                if (card) {
                    card.faceUp = j === i; // Last one face up
                    newPiles[i] = [...newPiles[i], card];
                }
            }
        }

        setDeck(newDeck);
        setDrawPile(newDeck);
        setPiles(newPiles);
        setFoundations(Array(4).fill([]));
        setDiscardPile([]);
        setScore(0);
    };

    const drawCard = () => {
        if (drawPile.length === 0) {
            // Recycle discard
            if (discardPile.length > 0) {
                const newDraw = discardPile.reverse().map(c => ({ ...c, faceUp: false }));
                setDrawPile(newDraw);
                setDiscardPile([]);
            }
        } else {
            const card = drawPile[drawPile.length - 1];
            const newDraw = drawPile.slice(0, -1);
            setDrawPile(newDraw);
            setDiscardPile(prev => [...prev, { ...card, faceUp: true }]);
        }
    };

    const handleCardClick = (source: string, pileIndex: number, cardIndex: number) => {
        // Source: 'pile', 'discard', 'foundation'
        let card: Card | null = null;
        if (source === 'pile') card = piles[pileIndex][cardIndex];
        if (source === 'discard') card = discardPile[discardPile.length - 1];

        if (!card || !card.faceUp) return;

        // Try to move to specific Foundation
        // Logic: Check all 4 foundations
        for (let f = 0; f < 4; f++) {
            if (canMoveToFoundation(card, f)) {
                moveCardToFoundation(source, pileIndex, cardIndex, f);
                return;
            }
        }

        // Try to move to other Tableau Piles
        // Logic: King to empty, or alternate color + rank-1
        // Only move top card (or stack if Tableau) to another Tableau
        // Simplified: Only implementing single card move for 'discard' and top of 'pile' for now to keep it sane
        // Full stack move is complex UI without Drag/Drop library. We'll stick to 'Smart Click Move'.
    };

    const canMoveToFoundation = (card: Card, fIndex: number) => {
        const foundation = foundations[fIndex];
        if (foundation.length === 0) {
            return card.value === 'A';
        }
        const top = foundation[foundation.length - 1];
        if (top.suit !== card.suit) return false;

        const cardVal = VALUES.indexOf(card.value);
        const topVal = VALUES.indexOf(top.value);
        return cardVal === topVal + 1;
    };

    const moveCardToFoundation = (source: string, pIdx: number, cIdx: number, fIdx: number) => {
        const newFoundations = [...foundations];
        let card: Card;

        if (source === 'pile') {
            const newPiles = [...piles];
            card = newPiles[pIdx].pop()!;
            // Flip new top
            if (newPiles[pIdx].length > 0) {
                newPiles[pIdx][newPiles[pIdx].length - 1].faceUp = true;
            }
            setPiles(newPiles);
        } else {
            // Discard
            const newDiscard = [...discardPile];
            card = newDiscard.pop()!;
            setDiscardPile(newDiscard);
        }

        newFoundations[fIdx] = [...newFoundations[fIdx], card];
        setFoundations(newFoundations);
        setScore(s => s + 10);
    };

    const CardView = ({ card, onClick }: { card: Card, onClick?: () => void }) => (
        <div
            onClick={onClick}
            className={`
                w-16 h-24 md:w-20 md:h-28 rounded-lg shadow-md border border-gray-300 flex flex-col items-center justify-center select-none cursor-pointer transition-transform hover:-translate-y-1
                ${card.faceUp ? 'bg-white' : 'bg-blue-900 border-blue-800'}
                ${card.faceUp && (['♥', '♦'].includes(card.suit) ? 'text-red-500' : 'text-black')}
                relative
            `}
        >
            {!card.faceUp ? (
                <div className="w-full h-full bg-blue-800 opacity-50 rounded-lg bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>
            ) : (
                <>
                    <div className="absolute top-1 left-1 text-sm font-bold">{card.value}</div>
                    <div className="text-3xl">{card.suit}</div>
                    <div className="absolute bottom-1 right-1 text-sm font-bold rotate-180">{card.value}</div>
                </>
            )}
        </div>
    );

    return (
        <div className="min-h-screen p-8 flex flex-col items-center bg-[#1e4a2e] relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-800/40 via-[#0a2614] to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <div className="max-w-5xl w-full relative z-10">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-white font-mono">SOLO PROTOCOL</h1>
                    <div className="flex gap-8 text-xl font-mono text-yellow-400">
                        <div>Score: {score}</div>
                        <button onClick={initGame} className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white">
                            <RefreshCw size={20} />
                        </button>
                    </div>
                </div>

                {/* Top Row: Draw & Foundations */}
                <div className="flex justify-between mb-12">
                    <div className="flex gap-4">
                        {/* Draw Pile */}
                        <div onClick={drawCard} className="w-16 h-24 md:w-20 md:h-28 border-2 border-white/20 rounded-lg bg-blue-900 cursor-pointer flex items-center justify-center relative">
                            {drawPile.length > 0 ? (
                                <div className="w-full h-full bg-blue-800 rounded-lg border border-blue-700"></div>
                            ) : (
                                <RefreshCw className="text-white/20" />
                            )}
                            <div className="absolute -bottom-6 text-xs text-white/50 uppercase">Deck</div>
                        </div>

                        {/* Discard Pile */}
                        <div className="w-16 h-24 md:w-20 md:h-28 min-h-[96px] relative">
                            {discardPile.length > 0 ? (
                                <CardView
                                    card={discardPile[discardPile.length - 1]}
                                    onClick={() => handleCardClick('discard', -1, -1)}
                                />
                            ) : (
                                <div className="w-full h-full border border-dashed border-white/20 rounded-lg"></div>
                            )}
                            <div className="absolute -bottom-6 left-0 w-full text-center text-xs text-white/50 uppercase">Draw</div>
                        </div>
                    </div>

                    {/* Foundations */}
                    <div className="flex gap-4">
                        {foundations.map((pile, i) => (
                            <div key={i} className="w-16 h-24 md:w-20 md:h-28 border border-white/20 rounded-lg bg-black/20 relative flex items-center justify-center">
                                {pile.length > 0 ? (
                                    <CardView card={pile[pile.length - 1]} />
                                ) : (
                                    <div className="text-4xl text-white/10">{['♠', '♥', '♦', '♣'][i]}</div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Piles */}
                <div className="flex justify-between gap-2 md:gap-4">
                    {piles.map((pile, pIdx) => (
                        <div key={pIdx} className="w-16 md:w-20 relative min-h-[400px]">
                            {pile.map((card, cIdx) => (
                                <div
                                    key={card.id}
                                    className="absolute transition-all"
                                    style={{ top: `${cIdx * 24}px` }}
                                >
                                    <CardView
                                        card={card}
                                        onClick={() => handleCardClick('pile', pIdx, cIdx)}
                                    />
                                </div>
                            ))}
                            {pile.length === 0 && (
                                <div className="w-16 h-24 md:w-20 md:h-28 border border-dashed border-white/10 rounded-lg absolute top-0"></div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="absolute bottom-8 text-white/30 text-sm">
                * Simplified Version: Click cards to auto-move to Foundations.
            </div>
        </div>
    );
}
