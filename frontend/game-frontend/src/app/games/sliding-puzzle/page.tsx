"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Lightbulb, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { apiFetch } from '@/lib/api';


export default function SlidingPuzzle() {
    const [grid, setGrid] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 0]);
    const [moves, setMoves] = useState(0);
    const [isSolved, setIsSolved] = useState(false);
    const [hintIndex, setHintIndex] = useState<number | null>(null);
    const [isThinking, setIsThinking] = useState(false);
    const router = useRouter();

    const shuffle = () => {
        let newGrid = [1, 2, 3, 4, 5, 6, 7, 8, 0];
        // Simple shuffle (ensure solvable)
        for (let i = 0; i < 100; i++) {
            const emptyPos = newGrid.indexOf(0);
            const adj = getAdjacent(emptyPos);
            const randomNeighbor = adj[Math.floor(Math.random() * adj.length)];
            [newGrid[emptyPos], newGrid[randomNeighbor]] = [newGrid[randomNeighbor], newGrid[emptyPos]];
        }
        setGrid(newGrid);
        setMoves(0);
        setIsSolved(false);
        setHintIndex(null);
    };

    const getAdjacent = (pos: number) => {
        const adj: Record<number, number[]> = {
            0: [1, 3], 1: [0, 2, 4], 2: [1, 5],
            3: [0, 4, 6], 4: [1, 3, 5, 7], 5: [2, 4, 8],
            6: [3, 7], 7: [4, 6, 8], 8: [5, 7]
        };
        return adj[pos] || [];
    };

    const handleTileClick = (index: number) => {
        if (isSolved) return;
        const emptyPos = grid.indexOf(0);
        const adj = getAdjacent(emptyPos);

        if (adj.includes(index)) {
            const newGrid = [...grid];
            [newGrid[emptyPos], newGrid[index]] = [newGrid[index], newGrid[emptyPos]];
            setGrid(newGrid);
            setMoves(moves + 1);
            setHintIndex(null);

            if (newGrid.every((v, i) => v === (i === 8 ? 0 : i + 1))) {
                setIsSolved(true);
            }
        }
    };

    const getHint = async () => {
        if (isSolved || isThinking) return;
        setIsThinking(true);
        try {
            const data = await apiFetch('/api/games/puzzle-hint', {
                method: 'POST',
                body: JSON.stringify({ grid: grid })
            });

            if (data && typeof data.index === 'number') {
                setHintIndex(data.index);
            } else {
                throw new Error("Invalid Hint Response");
            }
        } catch (error: any) {
            console.warn("Puzzle Hint Error (quiet):", error);

            alert(`AI Error: ${error.message}`);
        } finally {
            setIsThinking(false);
        }
    };


    useEffect(() => {
        if (isSolved) {
            const reportResult = async () => {
                try {
                    await apiFetch('/api/games/report-result', {
                        method: 'POST',
                        body: JSON.stringify({
                            gameType: "SlidingPuzzle",
                            isVictory: true
                        })
                    });
                } catch (error) {
                    console.warn("Failed to report result (quiet):", error);

                }
            };
            reportResult();

        }
    }, [isSolved]);

    useEffect(() => {
        shuffle();
    }, []);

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
                <h1 className="text-5xl font-bold text-gradient mb-2 uppercase tracking-tighter">Sliding Puzzle</h1>
                <p className="text-gray-500 font-mono text-sm">AI Helper: Manhattan Heuristic Engine</p>
            </div>

            <div className="flex gap-8 mb-8">
                <div className="text-center">
                    <div className="text-3xl font-black text-blue-400">{moves}</div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Steps Taken</div>
                </div>
                <div className="w-px bg-white/10" />
                <div className="text-center">
                    <div className={`text-3xl font-black ${isSolved ? 'text-green-400' : 'text-gray-400'}`}>
                        {isSolved ? "SOLVED" : "ACTIVE"}
                    </div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Status</div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-2 bg-muted/20 border border-white/5 rounded-2xl w-full max-w-[360px] aspect-square shadow-2xl overflow-hidden relative">
                {grid.map((tile, i) => (
                    <button
                        key={i}
                        onClick={() => handleTileClick(i)}
                        disabled={tile === 0 || isSolved}
                        className={`text-3xl font-black rounded-xl border flex items-center justify-center transition-all duration-300 transform active:scale-95 ${tile === 0 ? 'bg-transparent border-transparent cursor-default' :
                            hintIndex === i ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)] animate-pulse' :
                                'bg-white/5 border-white/10 text-foreground hover:bg-white/10 hover:border-white/20'
                            }`}
                    >
                        {tile !== 0 && tile}
                    </button>
                ))}

                {isSolved && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-500 rounded-2xl">
                        <CheckCircle2 size={80} className="text-green-400 mb-4" />
                        <h2 className="text-2xl font-bold text-white uppercase tracking-widest">Sequence Restored</h2>
                        <button onClick={shuffle} className="mt-4 text-blue-400 font-bold hover:underline">SIMULATE AGAIN</button>
                    </div>
                )}
            </div>

            <div className="mt-12 flex gap-4">
                <button
                    onClick={shuffle}
                    className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-foreground font-bold rounded-lg hover:bg-white/10 transition-colors"
                >
                    <RefreshCw size={20} /> RESET
                </button>
                <button
                    onClick={getHint}
                    disabled={isSolved || isThinking}
                    className={`flex items-center gap-2 px-6 py-3 bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 font-bold rounded-lg hover:bg-yellow-500/30 transition-colors disabled:opacity-50 ${isThinking ? 'animate-pulse' : ''}`}
                >
                    <Lightbulb size={20} /> AI HINT
                </button>
            </div>
        </div>
    );
}
