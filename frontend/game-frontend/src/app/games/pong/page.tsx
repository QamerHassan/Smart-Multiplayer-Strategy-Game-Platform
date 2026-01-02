"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Activity } from 'lucide-react';

const W = 600;
const H = 400;

export default function Pong() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState([0, 0]);
    const loopRef = useRef<number>(0);

    // State refs
    const ball = useRef({ x: W / 2, y: H / 2, dx: 4, dy: 4, size: 10 });
    const p1 = useRef({ y: H / 2 - 40, h: 80, score: 0 });
    const p2 = useRef({ y: H / 2 - 40, h: 80, score: 0 }); // AI

    useEffect(() => {
        loopRef.current = requestAnimationFrame(loop);
        window.addEventListener('mousemove', handleMove);
        return () => {
            cancelAnimationFrame(loopRef.current);
            window.removeEventListener('mousemove', handleMove);
        };
    }, []);

    const handleMove = (e: MouseEvent) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const y = e.clientY - rect.top - p1.current.h / 2;
        // Clamp
        p1.current.y = Math.max(0, Math.min(H - p1.current.h, y));
    };

    const loop = () => {
        update();
        draw();
        loopRef.current = requestAnimationFrame(loop);
    };

    const update = () => {
        const b = ball.current;
        b.x += b.dx;
        b.y += b.dy;

        // Bounce Top/Bot
        if (b.y < 0 || b.y > H) b.dy *= -1;

        // AI
        const dest = b.y - p2.current.h / 2;
        p2.current.y += (dest - p2.current.y) * 0.1;
        // Clamp AI
        p2.current.y = Math.max(0, Math.min(H - p2.current.h, p2.current.y));

        // Paddles
        // P1 (Left)
        if (b.x < 20 && b.y > p1.current.y && b.y < p1.current.y + p1.current.h) {
            b.dx *= -1.05; // Speed up
            b.x = 20;
        }

        // P2 (Right)
        if (b.x > W - 20 && b.y > p2.current.y && b.y < p2.current.y + p2.current.h) {
            b.dx *= -1.05;
            b.x = W - 20;
        }

        // Score
        if (b.x < 0) {
            p2.current.score++;
            setScore([p1.current.score, p2.current.score]);
            resetBall();
        }
        if (b.x > W) {
            p1.current.score++;
            setScore([p1.current.score, p2.current.score]);
            resetBall();
        }
    };

    const resetBall = () => {
        ball.current = { x: W / 2, y: H / 2, dx: (Math.random() > 0.5 ? 4 : -4), dy: (Math.random() * 6) - 3, size: 10 };
    };

    const draw = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // Clear
        ctx.fillStyle = '#172554'; // blue-950
        ctx.fillRect(0, 0, W, H);

        // Net
        ctx.strokeStyle = '#3b82f6';
        ctx.setLineDash([5, 15]);
        ctx.beginPath();
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.stroke();

        // Ball
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(ball.current.x, ball.current.y, ball.current.size, 0, Math.PI * 2);
        ctx.fill();

        // Paddles
        ctx.shadowColor = '#3b82f6';
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(10, p1.current.y, 10, p1.current.h);
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.fillRect(W - 20, p2.current.y, 10, p2.current.h);

        ctx.shadowBlur = 0;
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-blue-950 p-8 relative cursor-none">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50 cursor-pointer">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-blue-400 mb-8 flex items-center gap-2"><Activity /> KINETIC RELAY</h1>

            <div className="relative border-4 border-blue-900 rounded-lg shadow-2xl">
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex gap-12 text-4xl font-mono text-blue-400 font-bold">
                    <span>{score[0]}</span>
                    <span className="text-blue-900">:</span>
                    <span>{score[1]}</span>
                </div>
                <canvas ref={canvasRef} width={W} height={H} className="bg-black" />
            </div>

            <div className="mt-8 text-blue-500/50 uppercase tracking-widest text-sm">Control with Mouse Y</div>
        </div>
    );
}
