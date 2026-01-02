"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Circle } from 'lucide-react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;

export default function Snake() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'gameover'>('playing');

    // Game state in refs for loop
    const snakeRef = useRef([{ x: 10, y: 10 }]);
    const dirRef = useRef({ x: 1, y: 0 });
    const nextDirRef = useRef({ x: 1, y: 0 });
    const foodRef = useRef({ x: 15, y: 10 });
    const loopRef = useRef<any>(null);

    useEffect(() => {
        startGame();
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            clearInterval(loopRef.current);
        };
    }, []);

    const startGame = () => {
        snakeRef.current = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
        dirRef.current = { x: 1, y: 0 };
        nextDirRef.current = { x: 1, y: 0 };
        spawnFood();
        setScore(0);
        setGameState('playing');
        if (loopRef.current) clearInterval(loopRef.current);
        loopRef.current = setInterval(update, 100);
    };

    const spawnFood = () => {
        foodRef.current = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * (GRID_SIZE - 2)) // Avoid bottom UI area if any
        };
    };

    const handleKey = (e: KeyboardEvent) => {
        switch (e.key) {
            case 'ArrowUp': if (dirRef.current.y === 0) nextDirRef.current = { x: 0, y: -1 }; break;
            case 'ArrowDown': if (dirRef.current.y === 0) nextDirRef.current = { x: 0, y: 1 }; break;
            case 'ArrowLeft': if (dirRef.current.x === 0) nextDirRef.current = { x: -1, y: 0 }; break;
            case 'ArrowRight': if (dirRef.current.x === 0) nextDirRef.current = { x: 1, y: 0 }; break;
        }
    };

    const update = () => {
        dirRef.current = nextDirRef.current;
        const head = snakeRef.current[0];
        const newHead = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y };

        // Wall Collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
            endGame(); return;
        }

        // Self Collision
        if (snakeRef.current.some(s => s.x === newHead.x && s.y === newHead.y)) {
            endGame(); return;
        }

        const newSnake = [newHead, ...snakeRef.current];

        // Food?
        if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
            setScore(s => s + 10);
            spawnFood();
        } else {
            newSnake.pop();
        }

        snakeRef.current = newSnake;
        draw();
    };

    const endGame = () => {
        clearInterval(loopRef.current);
        setGameState('gameover');
    };

    const draw = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // BG
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, GRID_SIZE * CELL_SIZE, GRID_SIZE * CELL_SIZE);

        // Snake
        ctx.fillStyle = '#22c55e';
        snakeRef.current.forEach(s => {
            ctx.fillRect(s.x * CELL_SIZE, s.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
        });

        // Food
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(foodRef.current.x * CELL_SIZE + CELL_SIZE / 2, foodRef.current.y * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-green-500 mb-8 flex items-center gap-2"><Circle /> SERPENT CORE</h1>

            <div className="relative border-4 border-green-900 rounded-lg shadow-[0_0_50px_rgba(34,197,94,0.2)]">
                <canvas ref={canvasRef} width={GRID_SIZE * CELL_SIZE} height={GRID_SIZE * CELL_SIZE} className="bg-slate-900" />

                {gameState === 'gameover' && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                        <div className="text-4xl text-red-500 font-bold mb-4">CRASHED</div>
                        <div className="text-white mb-6">Length: {score / 10}</div>
                        <button onClick={startGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                            <RefreshCw /> Respawn
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-8 text-green-500/50 uppercase tracking-widest text-sm">Use Arrow Keys</div>
        </div>
    );
}
