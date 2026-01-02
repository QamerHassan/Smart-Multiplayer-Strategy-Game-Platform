"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Gamepad2 } from 'lucide-react';

const CANVAS_W = 800;
const CANVAS_H = 400;

interface Player {
    x: number;
    y: number;
    dx: number;
    dy: number;
    w: number;
    h: number;
    grounded: boolean;
}

interface Platform {
    x: number;
    y: number;
    w: number;
    h: number;
    type: 'normal' | 'hazard' | 'goal';
}

const LEVELS = [
    // Level 1
    [
        { x: 0, y: 350, w: 800, h: 50, type: 'normal' }, // Floor
        { x: 300, y: 250, w: 100, h: 20, type: 'normal' },
        { x: 500, y: 150, w: 100, h: 20, type: 'normal' },
        { x: 700, y: 100, w: 50, h: 50, type: 'goal' }
    ],
    // Level 2 (Hazards)
    [
        { x: 0, y: 350, w: 200, h: 50, type: 'normal' },
        { x: 200, y: 380, w: 400, h: 20, type: 'hazard' }, // Lava
        { x: 600, y: 350, w: 200, h: 50, type: 'normal' },
        { x: 250, y: 250, w: 100, h: 20, type: 'normal' },
        { x: 450, y: 150, w: 100, h: 20, type: 'normal' },
        { x: 700, y: 280, w: 50, h: 50, type: 'goal' }
    ]
] as Platform[][];

export default function Platformer() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [levelIdx, setLevelIdx] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'gameover' | 'won'>('playing');
    const [deaths, setDeaths] = useState(0);

    // Refs for loop
    const playerRef = useRef<Player>({ x: 50, y: 300, dx: 0, dy: 0, w: 30, h: 30, grounded: false });
    const keysRef = useRef<{ [key: string]: boolean }>({});
    const frameRef = useRef(0);

    const initLevel = (idx: number) => {
        playerRef.current = { x: 50, y: 300, dx: 0, dy: 0, w: 30, h: 30, grounded: false };
        setLevelIdx(idx);
        setGameState('playing');
    };

    useEffect(() => {
        window.addEventListener('keydown', handleDown);
        window.addEventListener('keyup', handleUp);
        frameRef.current = requestAnimationFrame(loop);
        return () => {
            window.removeEventListener('keydown', handleDown);
            window.removeEventListener('keyup', handleUp);
            cancelAnimationFrame(frameRef.current);
        };
    }, [levelIdx, gameState]);

    const handleDown = (e: KeyboardEvent) => keysRef.current[e.key] = true;
    const handleUp = (e: KeyboardEvent) => keysRef.current[e.key] = false;

    const loop = () => {
        if (gameState !== 'playing') return;

        update();
        draw();
        frameRef.current = requestAnimationFrame(loop);
    };

    const update = () => {
        const p = playerRef.current;
        const platforms = LEVELS[levelIdx % LEVELS.length];

        // Input
        if (keysRef.current['ArrowRight']) p.dx = 5;
        else if (keysRef.current['ArrowLeft']) p.dx = -5;
        else p.dx *= 0.8; // Friction

        if (keysRef.current['ArrowUp'] && p.grounded) {
            p.dy = -12;
            p.grounded = false;
        }

        // Physics
        p.dy += 0.6; // Gravity
        p.x += p.dx;
        p.y += p.dy;
        p.grounded = false;

        // Collisions
        // Floor / Platforms
        platforms.forEach(plat => {
            if (
                p.x < plat.x + plat.w &&
                p.x + p.w > plat.x &&
                p.y < plat.y + plat.h &&
                p.y + p.h > plat.y
            ) {
                // Determine side
                // Simple: if falling and previous y was above, land.
                if (p.dy > 0 && (p.y - p.dy + p.h) <= plat.y) {
                    p.y = plat.y - p.h;
                    p.dy = 0;
                    p.grounded = true;

                    if (plat.type === 'hazard') {
                        die();
                    } else if (plat.type === 'goal') {
                        nextLevel();
                    }
                }
            }
        });

        // Bounds
        if (p.y > CANVAS_H) die();
        if (p.x < 0) p.x = 0;
        if (p.x > CANVAS_W - p.w) p.x = CANVAS_W - p.w;
    };

    const die = () => {
        setDeaths(d => d + 1);
        playerRef.current = { x: 50, y: 300, dx: 0, dy: 0, w: 30, h: 30, grounded: false };
    };

    const nextLevel = () => {
        if (levelIdx + 1 >= LEVELS.length) {
            setGameState('won');
        } else {
            initLevel(levelIdx + 1);
        }
    };

    const draw = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // Bg
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Platforms
        const platforms = LEVELS[levelIdx % LEVELS.length];
        platforms.forEach(plat => {
            if (plat.type === 'normal') ctx.fillStyle = '#6366f1';
            if (plat.type === 'hazard') ctx.fillStyle = '#ef4444';
            if (plat.type === 'goal') ctx.fillStyle = '#22c55e';
            ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        });

        // Player
        const p = playerRef.current;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(p.x, p.y, p.w, p.h);
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-indigo-950 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-indigo-400 mb-8 flex items-center gap-2"><Gamepad2 /> NEON RUNNER</h1>

            <div className="relative border-4 border-indigo-900 rounded-lg shadow-2xl bg-black">
                <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} />

                {gameState === 'won' && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                        <div className="text-5xl font-black text-green-400 mb-4">COURSE COMPLETE</div>
                        <div className="text-white mb-6">Total Respawns: {deaths}</div>
                        <button onClick={() => initLevel(0)} className="bg-white text-black px-8 py-3 rounded font-bold flex items-center gap-2 hover:scale-105">
                            <RefreshCw /> Run Again
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-8 text-indigo-400/50 uppercase tracking-widest text-sm flex gap-8">
                <span>Level: {levelIdx + 1}</span>
                <span>Deaths: {deaths}</span>
                <span>Controls: Arrows</span>
            </div>
        </div>
    );
}
