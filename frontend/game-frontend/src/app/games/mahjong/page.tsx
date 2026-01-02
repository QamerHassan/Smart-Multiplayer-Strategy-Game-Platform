"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Layers } from 'lucide-react';

// Mahjong Solitaire Logic (Simplified Layering)

interface Tile {
    id: number;
    type: string;
    layer: number;
    r: number;
    c: number;
    visible: boolean;
    removed: boolean;
}

const TILE_TYPES = [
    '🔴', '🔵', '🟢', '🟡', '🟣', '🟠',
    '🀄', '🀅', '🀆',
    '🀇', '🀈', '🀉', '🀊', '🀋',
    '🎋', '🎍', '🎎', '🎏'
];

export default function Mahjong() {
    const router = useRouter();
    const [tiles, setTiles] = useState<Tile[]>([]);
    const [selectedTileId, setSelectedTileId] = useState<number | null>(null);
    const [matches, setMatches] = useState(0);
    const [score, setScore] = useState(0);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        // Generate Layout (Turtle-ish)
        // 4 Layers.
        // We need pairs. Total tiles must be even.
        // Let's create a simplified pyramid 
        // L0: 6x8 grid base (sparse)
        // L1: 4x6
        // L2: 2x4
        // L3: 1x2 (Top)

        const layout = [];
        let idCounter = 0;

        const addTile = (l: number, r: number, c: number) => {
            layout.push({ id: idCounter++, layer: l, r, c });
        };

        // Layer 0 (Base) - 30 tiles
        for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c += 2) addTile(0, r, c + (r % 2));

        // Layer 1 - 12 tiles
        for (let r = 1; r < 5; r++) for (let c = 2; c < 6; c += 2) addTile(1, r, c + (r % 2));

        // Layer 2 - 6 tiles
        for (let r = 2; r < 4; r++) for (let c = 2; c < 5; c += 2) addTile(2, r, c + 1);

        // Layer 3 - 2 tiles
        addTile(3, 2.5, 3.5); // Float coords for visual centering logic (simplified here just usually grid)
        addTile(3, 2.5, 4.5); // Let's just stick to integer grid to keep neighbors simple. simplified:

        // Actually, let's just make a flat list of positions and randomly assign types in pairs.
        const positions = [
            // L0
            ...Array.from({ length: 6 }, (_, r) => Array.from({ length: 8 }, (_, c) => ({ l: 0, r, c }))).flat(),
            // L1
            ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => ({ l: 1, r: r + 1, c: c + 2 }))).flat(),
            // L2
            ...Array.from({ length: 2 }, (_, r) => Array.from({ length: 2 }, (_, c) => ({ l: 2, r: r + 2, c: c + 3 }))).flat(),
        ].filter((_, i) => i % 2 === 0); // Sparsify to reduce count approx 40 tiles

        // Populate Types
        const finalTiles: Tile[] = [];
        const typeCount = Math.floor(positions.length / 2);
        const typesToUse = [];
        for (let i = 0; i < typeCount; i++) {
            const t = TILE_TYPES[i % TILE_TYPES.length];
            typesToUse.push(t);
            typesToUse.push(t);
        }

        // Shuffle types
        typesToUse.sort(() => Math.random() - 0.5);

        positions.forEach((pos, i) => {
            if (i < typesToUse.length) {
                finalTiles.push({
                    id: i,
                    type: typesToUse[i],
                    layer: pos.l,
                    r: pos.r,
                    c: pos.c,
                    visible: true,
                    removed: false
                });
            }
        });

        setTiles(finalTiles);
        setSelectedTileId(null);
        setMatches(0);
        setScore(0);
    };

    const isFree = (tile: Tile) => {
        // Simplified Logic: 
        // 1. No tile directly above (layer + 1) covering it (overlapping r/c)
        // 2. Left or Right side is open (curr layer)
        // Note: Our grid is integer based. 
        // Overlap: simple r,c match on layer+1.
        // Left/Right: r, c-1 or r, c+1

        const covered = tiles.some(t => !t.removed && t.layer === tile.layer + 1 && Math.abs(t.r - tile.r) < 1 && Math.abs(t.c - tile.c) < 1);
        if (covered) return false;

        const leftBlocked = tiles.some(t => !t.removed && t.layer === tile.layer && t.r === tile.r && t.c === tile.c - 1);
        const rightBlocked = tiles.some(t => !t.removed && t.layer === tile.layer && t.r === tile.r && t.c === tile.c + 1);

        return !leftBlocked || !rightBlocked;
    };

    const handleTileClick = (tile: Tile) => {
        if (!isFree(tile)) return;

        if (selectedTileId === null) {
            setSelectedTileId(tile.id);
        } else if (selectedTileId === tile.id) {
            setSelectedTileId(null); // Deselect
        } else {
            const selected = tiles.find(t => t.id === selectedTileId);
            if (selected && selected.type === tile.type) {
                // Match!
                const newTiles = tiles.map(t => {
                    if (t.id === tile.id || t.id === selected.id) return { ...t, removed: true };
                    return t;
                });
                setTiles(newTiles);
                setMatches(m => m + 1);
                setScore(s => s + 100);
                setSelectedTileId(null);
            } else {
                setSelectedTileId(tile.id); // Switch selection
            }
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-[#1a120b] relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-[#1a120b] to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <div className="flex justify-between items-center w-full max-w-4xl mb-8 z-10">
                <h1 className="text-4xl font-bold text-amber-500 font-serif flex items-center gap-2"><Layers /> TILE SYNTHESIS</h1>
                <div className="flex gap-8 text-xl text-amber-200">
                    <div>Matches: {matches}</div>
                    <div>Score: {score}</div>
                    <button onClick={initGame}><RefreshCw /></button>
                </div>
            </div>

            <div className="relative w-[800px] h-[600px] bg-black/20 rounded-xl border border-white/5 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-full h-full transform scale-90 translate-x-12 translate-y-12">
                        {tiles.map(tile => !tile.removed && (
                            <div
                                key={tile.id}
                                onClick={() => handleTileClick(tile)}
                                className={`
                                    absolute w-12 h-16 rounded-md cursor-pointer transition-all duration-200
                                    flex items-center justify-center text-3xl select-none
                                    border-b-4 border-r-4 border-amber-900/50
                                    ${selectedTileId === tile.id ? 'bg-amber-100 ring-4 ring-yellow-400 z-50 -translate-y-2' : 'bg-amber-50 hover:-translate-y-1 hover:brightness-110'}
                                    ${!isFree(tile) ? 'brightness-50 cursor-not-allowed' : ''}
                                `}
                                style={{
                                    left: `${tile.c * 50}px`,
                                    top: `${tile.r * 60}px`,
                                    zIndex: tile.layer * 10 + tile.c,
                                    boxShadow: `${tile.layer * 2}px ${tile.layer * 2}px 10px rgba(0,0,0,0.5)`
                                }}
                            >
                                <span className={!isFree(tile) ? 'opacity-30' : ''}>{tile.type}</span>
                                <div className="absolute bottom-0 right-1 text-[8px] text-black/30 font-mono">{tile.layer}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
