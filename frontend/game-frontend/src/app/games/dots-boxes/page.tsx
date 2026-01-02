"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, BoxSelect } from 'lucide-react';

const SIZE = 5; // 5x5 dots = 4x4 boxes

type Line = 'h' | 'v';

export default function DotsBoxes() {
    const router = useRouter();
    // Grid of horizontal lines: SIZE x (SIZE-1)
    // Grid of vertical lines: (SIZE-1) x SIZE
    // Boxes: (SIZE-1) x (SIZE-1)

    // Using Set for lines: "h-r-c" or "v-r-c"
    const [lines, setLines] = useState<Set<string>>(new Set());
    const [boxes, setBoxes] = useState<(string | null)[][]>(() =>
        Array(SIZE - 1).fill(null).map(() => Array(SIZE - 1).fill(null))
    );
    const [turn, setTurn] = useState<0 | 1>(0); // Player 0, Player 1
    const [scores, setScores] = useState([0, 0]);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        setLines(new Set());
        setBoxes(Array(SIZE - 1).fill(null).map(() => Array(SIZE - 1).fill(null)));
        setScores([0, 0]);
        setTurn(0);
    };

    const handleLineClick = (type: Line, r: number, c: number) => {
        const key = `${type}-${r}-${c}`;
        if (lines.has(key)) return;

        const newLines = new Set(lines);
        newLines.add(key);
        setLines(newLines);

        // Check for completed boxes
        const newBoxes = boxes.map(row => [...row]);
        let completed = 0;

        for (let br = 0; br < SIZE - 1; br++) {
            for (let bc = 0; bc < SIZE - 1; bc++) {
                if (newBoxes[br][bc]) continue; // Already taken

                // Box requires: h-br-bc, h-(br+1)-bc, v-br-bc, v-br-(bc+1)
                const hasTop = newLines.has(`h-${br}-${bc}`);
                const hasBot = newLines.has(`h-${br + 1}-${bc}`);
                const hasLeft = newLines.has(`v-${br}-${bc}`);
                const hasRight = newLines.has(`v-${br}-${bc + 1}`);

                if (hasTop && hasBot && hasLeft && hasRight) {
                    newBoxes[br][bc] = turn === 0 ? 'P1' : 'P2';
                    completed++;
                }
            }
        }

        if (completed > 0) {
            setBoxes(newBoxes);
            setScores(s => {
                const ns = [...s];
                ns[turn] += completed;
                return ns;
            });
            // Keep turn if scored
        } else {
            setTurn(t => t === 0 ? 1 : 0);
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-zinc-50 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-black/50 hover:text-black z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-3xl font-bold text-zinc-800 mb-8 flex items-center gap-2"><BoxSelect /> GRID CONQUEST</h1>

            <div className="flex gap-16 items-start">
                {/* Score */}
                <div className="flex flex-col gap-8">
                    <div className={`p-4 rounded-xl border-4 ${turn === 0 ? 'border-blue-500 bg-blue-50' : 'border-transparent bg-zinc-200'}`}>
                        <div className="text-zinc-500 text-xs uppercase font-bold">Player 1</div>
                        <div className="text-4xl font-black text-blue-600">{scores[0]}</div>
                    </div>
                    <div className={`p-4 rounded-xl border-4 ${turn === 1 ? 'border-red-500 bg-red-50' : 'border-transparent bg-zinc-200'}`}>
                        <div className="text-zinc-500 text-xs uppercase font-bold">Player 2</div>
                        <div className="text-4xl font-black text-red-600">{scores[1]}</div>
                    </div>
                </div>

                {/* Grid */}
                <div className="bg-white p-8 rounded-xl shadow-2xl relative select-none">
                    {/* Rows */}
                    {Array.from({ length: SIZE }).map((_, r) => (
                        <div key={r} className="flex">
                            {Array.from({ length: SIZE }).map((_, c) => (
                                <div key={`${r}-${c}`} className="relative">
                                    {/* Dot */}
                                    <div className="w-4 h-4 bg-zinc-800 rounded-full z-20 relative"></div>

                                    {/* Horizontal Line (Right) */}
                                    {c < SIZE - 1 && (
                                        <div
                                            onClick={() => handleLineClick('h', r, c)}
                                            className={`
                                                absolute top-1/2 left-2 w-16 h-2 -translate-y-1/2 cursor-pointer z-10 transition-colors
                                                ${lines.has(`h-${r}-${c}`) ? 'bg-zinc-800' : 'bg-zinc-100 hover:bg-yellow-200'}
                                            `}
                                        ></div>
                                    )}

                                    {/* Vertical Line (Down) */}
                                    {r < SIZE - 1 && (
                                        <div
                                            onClick={() => handleLineClick('v', r, c)}
                                            className={`
                                                absolute top-2 left-1/2 w-2 h-16 -translate-x-1/2 cursor-pointer z-10 transition-colors
                                                ${lines.has(`v-${r}-${c}`) ? 'bg-zinc-800' : 'bg-zinc-100 hover:bg-yellow-200'}
                                            `}
                                        ></div>
                                    )}

                                    {/* Box Fill */}
                                    {r < SIZE - 1 && c < SIZE - 1 && boxes[r][c] && (
                                        <div className={`
                                            absolute top-4 left-4 w-12 h-12 flex items-center justify-center font-bold text-white text-xl
                                            ${boxes[r][c] === 'P1' ? 'bg-blue-500' : 'bg-red-500'}
                                         `}>
                                            {boxes[r][c]}
                                        </div>
                                    )}

                                    {/* Spacing adjustments */}
                                    {c < SIZE - 1 && <div className="w-16"></div>}
                                </div>
                            ))}
                        </div>
                    ))}

                    {/* Row Spacing */}
                    {Array.from({ length: SIZE - 1 }).map((_, i) => <div key={i} className="h-16"></div>)}
                    {/* Wait, the flex column structure above is tricky with map. Proper absolute layout is easier here. */}
                </div>

                {/* Re-implementing layout purely with absolute for grid precision */}
                <div className="w-[340px] h-[340px] bg-white rounded-xl shadow-2xl relative p-6">
                    {Array.from({ length: SIZE }).map((_, r) => (
                        Array.from({ length: SIZE }).map((_, c) => (
                            <React.Fragment key={`${r}-${c}`}>
                                {/* Dot */}
                                <div
                                    className="absolute w-4 h-4 bg-zinc-800 rounded-full z-20"
                                    style={{ top: r * 70 + 20, left: c * 70 + 20 }}
                                ></div>

                                {/* H Line */}
                                {c < SIZE - 1 && (
                                    <div
                                        onClick={() => handleLineClick('h', r, c)}
                                        className={`absolute h-2 cursor-pointer z-10 transition-colors ${lines.has(`h-${r}-${c}`) ? 'bg-zinc-800' : 'bg-zinc-100 hover:bg-yellow-300'}`}
                                        style={{ top: r * 70 + 20 + 6, left: c * 70 + 30, width: 60 }} // Offset centered
                                    ></div>
                                )}

                                {/* V Line */}
                                {r < SIZE - 1 && (
                                    <div
                                        onClick={() => handleLineClick('v', r, c)}
                                        className={`absolute w-2 cursor-pointer z-10 transition-colors ${lines.has(`v-${r}-${c}`) ? 'bg-zinc-800' : 'bg-zinc-100 hover:bg-yellow-300'}`}
                                        style={{ top: r * 70 + 30, left: c * 70 + 20 + 6, height: 60 }}
                                    ></div>
                                )}

                                {/* Box */}
                                {r < SIZE - 1 && c < SIZE - 1 && boxes[r][c] && (
                                    <div
                                        className={`absolute flex items-center justify-center font-bold text-white text-xl animate-in zoom-in ${boxes[r][c] === 'P1' ? 'bg-blue-500' : 'bg-red-500'}`}
                                        style={{ top: r * 70 + 35, left: c * 70 + 35, width: 50, height: 50 }}
                                    >
                                        {boxes[r][c]}
                                    </div>
                                )}
                            </React.Fragment>
                        ))
                    ))}
                </div>
            </div>

            {(lines.size === 40) && ( // Total lines: 2 * 5 * 4 = 40
                <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-50">
                    <div className="text-6xl font-black mb-4">
                        {scores[0] > scores[1] ? <span className="text-blue-600">P1 WIN</span> : scores[1] > scores[0] ? <span className="text-red-600">P2 WIN</span> : "DRAW"}
                    </div>
                    <button onClick={initGame} className="bg-zinc-800 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2">
                        <RefreshCw /> Rematch
                    </button>
                </div>
            )}
        </div>
    );
}
