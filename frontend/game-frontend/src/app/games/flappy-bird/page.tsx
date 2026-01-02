"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Wind } from 'lucide-react';

export default function FlappyBird() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const loopRef = useRef(0);

    const state = useRef({
        bird: { y: 200, vy: 0 },
        pipes: [] as { x: number, h: number }[],
        frame: 0
    });

    useEffect(() => {
        initGame();
        window.addEventListener('keydown', jump);
        window.addEventListener('mousedown', jump);
        return () => {
            window.removeEventListener('keydown', jump);
            window.removeEventListener('mousedown', jump);
            cancelAnimationFrame(loopRef.current);
        };
    }, []);

    const initGame = () => {
        state.current = { bird: { y: 200, vy: 0 }, pipes: [], frame: 0 };
        setScore(0);
        setGameOver(false);
        loopRef.current = requestAnimationFrame(update);
    };

    const jump = () => {
        state.current.bird.vy = -6;
    };

    const update = () => {
        if (gameOver) return;

        const s = state.current;
        s.frame++;

        // Bird Physics
        s.bird.vy += 0.3;
        s.bird.y += s.bird.vy;

        // Spawn Pipes
        if (s.frame % 150 === 0) {
            s.pipes.push({ x: 400, h: Math.random() * 200 + 50 });
        }

        // Move Pipes
        s.pipes.forEach(p => p.x -= 2);
        // Remove pipes
        if (s.pipes.length && s.pipes[0].x < -50) s.pipes.shift();

        // Collision
        // Floor/Ceil
        if (s.bird.y < 0 || s.bird.y > 600) {
            setGameOver(true); return;
        }

        // Pipes
        s.pipes.forEach(p => {
            if (
                (s.bird.y < p.h || s.bird.y > p.h + 150) && // Hit vertical
                (p.x < 50 + 20 && p.x + 50 > 50) // Hit horizontal (bird x=50, w=20)
            ) {
                setGameOver(true);
            }
            // Score logic: pass
            if (p.x === 48) {
                setScore(sc => sc + 1);
            }
        });

        draw();
        if (!gameOver) loopRef.current = requestAnimationFrame(update);
    };

    const draw = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;
        const s = state.current;

        // BG
        ctx.fillStyle = '#0ea5e9'; // sky-500
        ctx.fillRect(0, 0, 400, 600);

        // Bird
        ctx.fillStyle = '#fbbf24'; // amber-400
        ctx.beginPath();
        ctx.arc(50 + 10, s.bird.y + 10, 10, 0, Math.PI * 2);
        ctx.fill();

        // Pipes
        ctx.fillStyle = '#22c55e'; // green-500
        s.pipes.forEach(p => {
            ctx.fillRect(p.x, 0, 50, p.h); // Top
            ctx.fillRect(p.x, p.h + 150, 50, 600 - (p.h + 150)); // Bottom
        });

        // Ground
        ctx.fillStyle = '#fde047';
        ctx.fillRect(0, 580, 400, 20);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-sky-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-sky-400 mb-8 flex items-center gap-2"><Wind /> CYBER WING</h1>

            <div className="relative border-4 border-sky-900 rounded bg-black">
                <canvas ref={canvasRef} width={400} height={600} />
                {gameOver && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                        <div className="text-4xl text-red-500 font-bold mb-4">DRONE DOWN</div>
                        <div className="text-white text-xl mb-6">Score: {score}</div>
                        <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                            <RefreshCw /> Relaunch
                        </button>
                    </div>
                )}
            </div>
            <div className="mt-8 text-sky-400/50 uppercase tracking-widest text-sm">Tap or Space to Flux</div>
        </div>
    );
}
