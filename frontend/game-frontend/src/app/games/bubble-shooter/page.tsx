"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Play, Trophy } from 'lucide-react';

// Game Constants
const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 640;
const BUBBLE_RADIUS = 20;
const GRID_ROWS = 9;
const GRID_COLS = 11;
const COLORS = ['#FF4444', '#44FF44', '#4444FF', '#FFFF44', '#FF44FF', '#44FFFF'];
const SHOOTER_Y = CANVAS_HEIGHT - 60;
const SPEED = 10;

interface Bubble {
    x: number;
    y: number;
    color: string;
    active: boolean;
    row: number;
    col: number;
}

interface Projectile {
    x: number;
    y: number;
    dx: number;
    dy: number;
    color: string;
    active: boolean;
}

export default function PlasmaBurst() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover' | 'victory'>('start');
    const [score, setScore] = useState(0);

    // Game State Refs (to avoid closure staleness in loop)
    const gridRef = useRef<Bubble[][]>([]);
    const projectileRef = useRef<Projectile | null>(null);
    const nextBubbleColorRef = useRef<string>(COLORS[0]);
    const scoreRef = useRef(0);
    const animationFrameRef = useRef<number>(0);

    // Initialize Grid
    const initGame = () => {
        const newGrid: Bubble[][] = [];
        for (let r = 0; r < GRID_ROWS; r++) {
            const row: Bubble[] = [];
            for (let c = 0; c < GRID_COLS; c++) {
                // Offset for hex grid
                const xOffset = (r % 2 === 0) ? 0 : BUBBLE_RADIUS;
                const x = BUBBLE_RADIUS + (c * BUBBLE_RADIUS * 2) + xOffset;
                const y = BUBBLE_RADIUS + (r * BUBBLE_RADIUS * 1.8);

                // Only fill top half initially
                const active = r < 5;
                const color = COLORS[Math.floor(Math.random() * COLORS.length)];

                row.push({ x, y, color, active, row: r, col: c });
            }
            newGrid.push(row);
        }
        gridRef.current = newGrid;
        scoreRef.current = 0;
        setScore(0);
        pickNextBubble();
        setGameState('playing');
        gameLoop();
    };

    const pickNextBubble = () => {
        nextBubbleColorRef.current = COLORS[Math.floor(Math.random() * COLORS.length)];
        projectileRef.current = {
            x: CANVAS_WIDTH / 2,
            y: SHOOTER_Y,
            dx: 0,
            dy: 0,
            color: nextBubbleColorRef.current,
            active: false
        };
    };

    const shoot = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (gameState !== 'playing' || !projectileRef.current || projectileRef.current.active) return;

        const rect = canvasRef.current!.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const angle = Math.atan2(mouseY - SHOOTER_Y, mouseX - (CANVAS_WIDTH / 2));
        projectileRef.current.dx = Math.cos(angle) * SPEED;
        projectileRef.current.dy = Math.sin(angle) * SPEED;
        projectileRef.current.active = true;
    };

    const detectCollision = (p: Projectile) => {
        // Wall collisions
        if (p.x < BUBBLE_RADIUS || p.x > CANVAS_WIDTH - BUBBLE_RADIUS) {
            p.dx *= -1;
            // Push it back in bounds to prevent sticking
            p.x = Math.max(BUBBLE_RADIUS, Math.min(p.x, CANVAS_WIDTH - BUBBLE_RADIUS));
        }
        if (p.y < BUBBLE_RADIUS) {
            // Hit ceiling - snap to top row
            snapToGrid(p);
            return true;
        }

        // Grid collisions
        for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
                const b = gridRef.current[r][c];
                if (!b.active) continue;

                const dx = p.x - b.x;
                const dy = p.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < BUBBLE_RADIUS * 1.8) {
                    snapToGrid(p);
                    return true;
                }
            }
        }
        return false;
    };

    const snapToGrid = (p: Projectile) => {
        let bestRow = 0;
        let bestCol = 0;
        let minDist = Infinity;

        // Find closest empty spot
        for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
                if (gridRef.current[r]?.[c]?.active) continue;

                const xOffset = (r % 2 === 0) ? 0 : BUBBLE_RADIUS;
                const spotX = BUBBLE_RADIUS + (c * BUBBLE_RADIUS * 2) + xOffset;
                const spotY = BUBBLE_RADIUS + (r * BUBBLE_RADIUS * 1.8);

                const dx = p.x - spotX;
                const dy = p.y - spotY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < minDist) {
                    minDist = dist;
                    bestRow = r;
                    bestCol = c;
                }
            }
        }

        if (bestRow < GRID_ROWS && gridRef.current[bestRow] && gridRef.current[bestRow][bestCol]) {
            gridRef.current[bestRow][bestCol].active = true;
            gridRef.current[bestRow][bestCol].color = p.color;

            // Check for matches
            handleMatches(bestRow, bestCol, p.color);

            // Check Game Over
            if (bestRow >= GRID_ROWS - 2) {
                setGameState('gameover');
            }
        }

        pickNextBubble();
    };

    const handleMatches = (r: number, c: number, color: string) => {
        const visited = new Set<string>();
        const queue = [{ r, c }];
        const matches: { r: number, c: number }[] = [];

        while (queue.length > 0) {
            const { r: currR, c: currC } = queue.pop()!;
            const key = `${currR},${currC}`;

            if (visited.has(key)) continue;
            visited.add(key);

            if (gridRef.current[currR]?.[currC]?.active && gridRef.current[currR][currC].color === color) {
                matches.push({ r: currR, c: currC });

                // Neighbors (Hex Grid)
                // Even row: (r-1, c-1), (r-1, c), (r, c-1), (r, c+1), (r+1, c-1), (r+1, c)
                // Odd row:  (r-1, c), (r-1, c+1), (r, c-1), (r, c+1), (r+1, c), (r+1, c+1)
                const isEven = currR % 2 === 0;
                const neighbors = isEven
                    ? [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]]
                    : [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]];

                for (const [dr, dc] of neighbors) {
                    const nr = currR + dr, nc = currC + dc;
                    if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS) {
                        queue.push({ r: nr, c: nc });
                    }
                }
            }
        }

        if (matches.length >= 3) {
            matches.forEach(m => {
                gridRef.current[m.r][m.c].active = false;
            });
            scoreRef.current += matches.length * 100;
            setScore(scoreRef.current);
            removeFloatingClusters();
        }
    };

    const removeFloatingClusters = () => {
        const visited = new Set<string>();
        const queue: { r: number, c: number }[] = [];

        // Start BFS from top row
        for (let c = 0; c < GRID_COLS; c++) {
            if (gridRef.current[0][c].active) {
                queue.push({ r: 0, c });
            }
        }

        while (queue.length > 0) {
            const { r, c } = queue.pop()!;
            const key = `${r},${c}`;
            if (visited.has(key)) continue;
            visited.add(key);

            const isEven = r % 2 === 0;
            const neighbors = isEven
                ? [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]]
                : [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]];

            for (const [dr, dc] of neighbors) {
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS && gridRef.current[nr][nc].active) {
                    queue.push({ r: nr, c: nc });
                }
            }
        }

        // Remove unvisited active bubbles
        for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
                if (gridRef.current[r][c].active && !visited.has(`${r},${c}`)) {
                    gridRef.current[r][c].active = false;
                    scoreRef.current += 50; // Bonus for drops
                    setScore(scoreRef.current);
                }
            }
        }
    };

    const gameLoop = () => {
        if (gameState === 'gameover') return;

        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // Clear Canvas
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw Grid
        gridRef.current.forEach((row) => {
            row.forEach((b) => {
                if (b.active) {
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, BUBBLE_RADIUS - 2, 0, Math.PI * 2);
                    ctx.fillStyle = b.color;
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
                    ctx.stroke();
                    // Shine
                    ctx.beginPath();
                    ctx.arc(b.x - 5, b.y - 5, BUBBLE_RADIUS / 3, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(255,255,255,0.3)';
                    ctx.fill();
                }
            });
        });

        // Update & Draw Projectile
        const p = projectileRef.current;
        if (p) {
            if (p.active) {
                p.x += p.dx;
                p.y += p.dy;
                if (detectCollision(p)) {
                    // Collision handled inside
                }
            }

            // Draw Projectile / Next Bubble
            ctx.beginPath();
            ctx.arc(p.x, p.y, BUBBLE_RADIUS - 2, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Draw Walls
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    useEffect(() => {
        if (gameState === 'playing') {
            animationFrameRef.current = requestAnimationFrame(gameLoop);
        }
        return () => cancelAnimationFrame(animationFrameRef.current);
    }, [gameState]);

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-black/90 relative overflow-hidden">
            {/* Background Effect */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-900/20 rounded-full blur-[128px] animate-pulse"></div>
            </div>

            <button
                onClick={() => router.back()}
                className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors z-20"
            >
                <ArrowLeft size={20} />
                Back to Lobby
            </button>

            <div className="relative z-10 flex gap-12 items-start">
                {/* Game Container */}
                <div className="relative">
                    <canvas
                        ref={canvasRef}
                        width={CANVAS_WIDTH}
                        height={CANVAS_HEIGHT}
                        onClick={shoot}
                        className="bg-gray-900 rounded-lg shadow-2xl border border-white/10 cursor-crosshair"
                    />

                    {gameState === 'start' && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg">
                            <h1 className="text-4xl font-bold text-white mb-4">PLASMA BURST</h1>
                            <button
                                onClick={initGame}
                                className="bg-primary hover:bg-primary/80 px-8 py-3 rounded-full font-bold text-white flex items-center gap-2 transition-transform hover:scale-105"
                            >
                                <Play size={20} /> Start Game
                            </button>
                        </div>
                    )}

                    {gameState === 'gameover' && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg">
                            <h1 className="text-4xl font-bold text-red-500 mb-2">GAME OVER</h1>
                            <p className="text-2xl text-white mb-6">Final Score: {score}</p>
                            <button
                                onClick={initGame}
                                className="bg-white hover:bg-gray-200 px-8 py-3 rounded-full font-bold text-black flex items-center gap-2 transition-transform hover:scale-105"
                            >
                                <RefreshCw size={20} /> Try Again
                            </button>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="hidden md:flex flex-col gap-6 w-64">
                    <div className="glass-panel p-6 rounded-xl border border-white/10">
                        <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Current Score</h2>
                        <div className="text-4xl font-mono text-primary font-bold">{score}</div>
                    </div>

                    <div className="glass-panel p-6 rounded-xl border border-white/10">
                        <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Trophy size={16} /> High Scores
                        </h2>
                        <div className="space-y-3">
                            {[
                                { name: "NebulaCommander", s: 15400 },
                                { name: "VoidWalker", s: 12100 },
                                { name: "StarDust", s: 8900 },
                            ].map((entry, i) => (
                                <div key={i} className="flex justify-between items-center text-sm">
                                    <span className="text-gray-300">{i + 1}. {entry.name}</span>
                                    <span className="font-mono text-primary">{entry.s}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-panel p-6 rounded-xl border border-white/10">
                        <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-3">Controls</h2>
                        <p className="text-gray-300 text-sm leading-relaxed">
                            <span className="text-primary font-bold">Mouse Move</span> to aim cannons.<br />
                            <span className="text-primary font-bold">Left Click</span> to fire plasma orb.<br />
                            <br />
                            Match 3+ orbs of same color to detonate.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
