"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Zap } from 'lucide-react';

export default function DinoRun() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const loopRef = useRef(0);

    const state = useRef({
        dino: { y: 200, dy: 0, grounded: true, ducking: false },
        obstacles: [] as { x: number, w: number, h: number, type: 'cactus' | 'bird' }[],
        frame: 0
    });

    useEffect(() => {
        initGame();
        window.addEventListener('keydown', handleInput);
        window.addEventListener('keyup', handleUp);
        return () => {
            window.removeEventListener('keydown', handleInput);
            window.removeEventListener('keyup', handleUp);
            cancelAnimationFrame(loopRef.current);
        };
    }, []);

    const initGame = () => {
        state.current = { dino: { y: 200, dy: 0, grounded: true, ducking: false }, obstacles: [], frame: 0 };
        setScore(0);
        setGameOver(false);
        loopRef.current = requestAnimationFrame(update);
    };

    const handleInput = (e: KeyboardEvent) => {
        if (e.code === 'Space' || e.key === 'ArrowUp') {
            if (state.current.dino.grounded) {
                state.current.dino.dy = -12;
                state.current.dino.grounded = false;
            }
        }
        if (e.key === 'ArrowDown') state.current.dino.ducking = true;
    };

    const handleUp = (e: KeyboardEvent) => {
        if (e.key === 'ArrowDown') state.current.dino.ducking = false;
    };

    const update = () => {
        if (gameOver) return;
        const s = state.current;
        s.frame++;
        setScore(Math.floor(s.frame / 5));

        // Physics
        s.dino.y += s.dino.dy;
        if (!s.dino.grounded) s.dino.dy += 0.8; // Gravity
        else s.dino.dy = 0;

        if (s.dino.y > 250) {
            s.dino.y = 250;
            s.dino.grounded = true;
        }

        // Obstacles
        if (s.frame % 100 === 0) {
            const isBird = Math.random() > 0.7 && s.frame > 500;
            s.obstacles.push({
                x: 600,
                w: isBird ? 40 : 20,
                h: isBird ? 20 : 40,
                type: isBird ? 'bird' : 'cactus'
            });
        }

        s.obstacles.forEach(o => o.x -= (6 + Math.floor(s.frame / 1000)));
        if (s.obstacles.length && s.obstacles[0].x < -50) s.obstacles.shift();

        // Collision
        const hitBoxH = s.dino.ducking ? 20 : 40;
        const dinoY = s.dino.ducking ? s.dino.y + 20 : s.dino.y;

        s.obstacles.forEach(o => {
            // Simple AABB
            // Dino X is fixed at 50, W 40
            const oY = o.type === 'bird' ? 220 : 290 - o.h; // Bird flies high, Cactus on ground(290)
            const oRealY = o.type === 'bird' ? 200 : 250; // Approximations

            /* 
               Correct Collision:
               Dino: x: 50, w: 40, y: dinoY, h: hitBoxH
               Obs: x: o.x, w: o.w, y: o.type=='bird' ? 180 : 250(ground)-h+40(offset)
            */

            // Simplifying coordinates to match visual
            // Ground Y is 250 + 40(dino H) = 290 bottom.
            // visual line drawn at 290

            const dx = 50; const dw = 40;
            const dy = s.dino.y + (s.dino.ducking ? 20 : 0);
            const dh = s.dino.ducking ? 20 : 40;

            const ox = o.x; const ow = o.w;
            const oy = o.type === 'bird' ? 210 : (290 - o.h);
            const oh = o.h;

            if (dx < ox + ow && dx + dw > ox &&
                dy < oy + oh && dy + dh > oy) {
                setGameOver(true);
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
        ctx.fillStyle = '#1a2e05'; // lime-950 dark
        ctx.fillRect(0, 0, 600, 300);

        // Ground
        ctx.strokeStyle = '#4d7c0f'; // lime-700
        ctx.beginPath(); ctx.moveTo(0, 290); ctx.lineTo(600, 290); ctx.stroke();

        // Dino
        ctx.fillStyle = '#a3e635'; // lime-400
        const dh = s.dino.ducking ? 20 : 40;
        ctx.fillRect(50, s.dino.y + (s.dino.ducking ? 20 : 0), 40, dh);

        // Obstacles
        ctx.fillStyle = '#f87171'; // red for danger
        s.obstacles.forEach(o => {
            const oy = o.type === 'bird' ? 210 : (290 - o.h);
            ctx.fillRect(o.x, oy, o.w, o.h);
        });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-lime-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-lime-400 mb-8 flex items-center gap-2"><Zap /> SYSTEM ESCAPE</h1>

            <div className="relative border-4 border-lime-900 rounded bg-black">
                <canvas ref={canvasRef} width={600} height={300} />
                {gameOver && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                        <div className="text-4xl text-red-500 font-bold mb-4">CAUGHT BY FIREWALL</div>
                        <div className="text-white text-xl mb-6">Score: {score}</div>
                        <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                            <RefreshCw /> REROUTE
                        </button>
                    </div>
                )}
            </div>
            <div className="mt-8 text-lime-400/50 uppercase tracking-widest text-sm">Space to Jump, Down to Duck</div>
        </div>
    );
}
