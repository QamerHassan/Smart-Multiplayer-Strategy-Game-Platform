"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Target } from 'lucide-react';

export default function Breakout() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const loopRef = useRef(0);

    // Game State
    const ballRef = useRef({ x: 300, y: 300, dx: 4, dy: -4, r: 8 });
    const paddleRef = useRef({ x: 250, w: 100, h: 10 });
    const bricksRef = useRef<{ x: number, y: number, w: number, h: number, active: boolean }[]>([]);

    useEffect(() => {
        initGame();
        window.addEventListener('mousemove', movePaddle);
        return () => {
            window.removeEventListener('mousemove', movePaddle);
            cancelAnimationFrame(loopRef.current);
        };
    }, []);

    const initGame = () => {
        setScore(0);
        setGameOver(false);
        ballRef.current = { x: 300, y: 300, dx: 4, dy: -4, r: 8 };

        const bricks = [];
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 8; c++) {
                bricks.push({ x: 50 + c * 65, y: 50 + r * 30, w: 60, h: 20, active: true });
            }
        }
        bricksRef.current = bricks;

        loopRef.current = requestAnimationFrame(update);
    };

    const movePaddle = (e: MouseEvent) => {
        if (canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            paddleRef.current.x = Math.max(0, Math.min(600 - paddleRef.current.w, e.clientX - rect.left - paddleRef.current.w / 2));
        }
    };

    const update = () => {
        if (gameOver) return;
        const ball = ballRef.current;
        const paddle = paddleRef.current;

        ball.x += ball.dx;
        ball.y += ball.dy;

        if (ball.x < 0 || ball.x > 600) ball.dx *= -1;
        if (ball.y < 0) ball.dy *= -1;
        if (ball.y > 600) {
            setGameOver(true);
            return;
        }

        if (ball.dy > 0 && ball.y + ball.r > 550 && ball.x > paddle.x && ball.x < paddle.x + paddle.w) {
            ball.dy *= -1.05; // Speed up
        }

        bricksRef.current.forEach(b => {
            if (b.active && ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
                b.active = false;
                ball.dy *= -1;
                setScore(s => s + 10);
            }
        });

        if (bricksRef.current.every(b => !b.active)) initGame();

        draw();
        if (!gameOver) loopRef.current = requestAnimationFrame(update);
    };

    const draw = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#172554';
        ctx.fillRect(0, 0, 600, 600);

        const ball = ballRef.current;
        const paddle = paddleRef.current;

        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(paddle.x, 550, paddle.w, paddle.h);

        bricksRef.current.forEach(b => {
            if (b.active) {
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(b.x, b.y, b.w, b.h);
            }
        });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-blue-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-blue-400 mb-8 flex items-center gap-2"><Target /> WALL BREAKER</h1>

            <div className="relative border-4 border-blue-900 rounded bg-black cursor-none">
                <canvas ref={canvasRef} width={600} height={600} />
                {gameOver && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                        <div className="text-4xl text-red-500 font-bold mb-4">SYSTEM BREACHED</div>
                        <div className="text-white text-xl mb-6">Score: {score}</div>
                        <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                            <RefreshCw /> Reboot
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
