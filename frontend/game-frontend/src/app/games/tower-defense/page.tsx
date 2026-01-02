"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, ShieldAlert, Zap } from 'lucide-react';

const GRID_W = 15;
const GRID_H = 10;
const CELL_SIZE = 40;

// Simple Path
const PATH = [
    { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }, { r: 1, c: 3 },
    { r: 2, c: 3 }, { r: 3, c: 3 }, { r: 4, c: 3 },
    { r: 4, c: 4 }, { r: 4, c: 5 }, { r: 4, c: 6 }, { r: 4, c: 7 },
    { r: 3, c: 7 }, { r: 2, c: 7 }, { r: 1, c: 7 },
    { r: 1, c: 8 }, { r: 1, c: 9 }, { r: 1, c: 10 }, { r: 1, c: 11 },
    { r: 2, c: 11 }, { r: 3, c: 11 }, { r: 4, c: 11 }, { r: 5, c: 11 }, { r: 6, c: 11 },
    { r: 6, c: 10 }, { r: 6, c: 9 }, { r: 6, c: 8 },
    { r: 7, c: 8 }, { r: 8, c: 8 }, { r: 8, c: 9 }, { r: 8, c: 10 }, { r: 8, c: 11 }, { r: 8, c: 12 }, { r: 8, c: 13 }, { r: 8, c: 14 }
];

interface Enemy {
    id: number;
    pathIdx: number;
    progress: number;
    hp: number;
    maxHp: number;
    speed: number;
    active: boolean;
    x: number;
    y: number;
}

interface Tower {
    id: number;
    r: number;
    c: number;
    range: number;
    damage: number;
    cooldown: number;
    lastShot: number;
    type: 'basic' | 'sniper';
}

export default function TowerDefense() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [money, setMoney] = useState(100);
    const [lives, setLives] = useState(20);
    const [wave, setWave] = useState(1);
    const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');

    // Game State Refs
    const enemiesRef = useRef<Enemy[]>([]);
    const towersRef = useRef<Tower[]>([]);
    const frameRef = useRef(0);
    const waveActiveRef = useRef(false);
    const spawnTimerRef = useRef(0);
    const spawnsLeftRef = useRef(0);

    const startGame = () => {
        enemiesRef.current = [];
        towersRef.current = [];
        setMoney(150);
        setLives(20);
        setWave(1);
        setGameState('playing');

        startWave(1);
        gameLoop();
    };

    const startWave = (w: number) => {
        spawnsLeftRef.current = 5 + w * 2;
        waveActiveRef.current = true;
        spawnTimerRef.current = 0;
    };

    const placeTower = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (gameState !== 'playing') return;
        const rect = canvasRef.current!.getBoundingClientRect();
        const c = Math.floor((e.clientX - rect.left) / CELL_SIZE);
        const r = Math.floor((e.clientY - rect.top) / CELL_SIZE);

        if (money >= 50 && !PATH.some(p => p.r === r && p.c === c) && !towersRef.current.some(t => t.r === r && t.c === c)) {
            towersRef.current.push({
                id: Math.random(),
                r, c,
                range: 3,
                damage: 20,
                cooldown: 30, // Frames
                lastShot: 0,
                type: 'basic'
            });
            setMoney(m => m - 50);
        }
    };

    const gameLoop = () => {
        if (gameState === 'gameover') return;

        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // Clear
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, GRID_W * CELL_SIZE, GRID_H * CELL_SIZE);

        // Draw Path
        ctx.fillStyle = '#374151';
        PATH.forEach(p => {
            ctx.fillRect(p.c * CELL_SIZE, p.r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        });

        // Spawn Logic
        if (waveActiveRef.current && spawnsLeftRef.current > 0) {
            spawnTimerRef.current++;
            if (spawnTimerRef.current > 60) { // Spawn every 60 frames
                enemiesRef.current.push({
                    id: Math.random(),
                    pathIdx: 0,
                    progress: 0,
                    hp: 50 + (wave * 10),
                    maxHp: 50 + (wave * 10),
                    speed: 0.05,
                    active: true,
                    x: PATH[0].c * CELL_SIZE,
                    y: PATH[0].r * CELL_SIZE
                });
                spawnsLeftRef.current--;
                spawnTimerRef.current = 0;
            }
        } else if (spawnsLeftRef.current === 0 && enemiesRef.current.length === 0 && waveActiveRef.current) {
            // Wave Complete
            waveActiveRef.current = false;
            setWave(w => {
                setTimeout(() => startWave(w + 1), 2000); // Auto start next
                return w + 1;
            });
        }

        // Update Enemies
        enemiesRef.current.forEach(en => {
            if (!en.active) return;
            en.progress += en.speed;

            if (en.progress >= 1) {
                en.pathIdx++;
                en.progress = 0;
            }

            if (en.pathIdx >= PATH.length - 1) {
                en.active = false; // Reached end
                setLives(l => {
                    const newL = l - 1;
                    if (newL <= 0) setGameState('gameover');
                    return newL;
                });
            } else {
                const p1 = PATH[en.pathIdx];
                const p2 = PATH[en.pathIdx + 1];
                en.x = (p1.c + (p2.c - p1.c) * en.progress) * CELL_SIZE + CELL_SIZE / 2;
                en.y = (p1.r + (p2.r - p1.r) * en.progress) * CELL_SIZE + CELL_SIZE / 2;
            }
        });
        enemiesRef.current = enemiesRef.current.filter(e => e.active);

        // Update Towers & Shoot
        towersRef.current.forEach(t => {
            t.lastShot++;
            if (t.lastShot >= t.cooldown) {
                // Find target
                const target = enemiesRef.current.find(e => {
                    const dx = (t.c * CELL_SIZE + CELL_SIZE / 2) - e.x;
                    const dy = (t.r * CELL_SIZE + CELL_SIZE / 2) - e.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    return dist <= t.range * CELL_SIZE;
                });

                if (target) {
                    // Shoot
                    ctx.strokeStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.moveTo(t.c * CELL_SIZE + CELL_SIZE / 2, t.r * CELL_SIZE + CELL_SIZE / 2);
                    ctx.lineTo(target.x, target.y);
                    ctx.stroke();

                    target.hp -= t.damage;
                    t.lastShot = 0; // Reset cooldown
                    if (target.hp <= 0) {
                        target.active = false;
                        setMoney(m => m + 10);
                    }
                }
            }

            // Draw Tower
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(t.c * CELL_SIZE + 5, t.r * CELL_SIZE + 5, CELL_SIZE - 10, CELL_SIZE - 10);
        });

        // Draw Enemies
        enemiesRef.current.forEach(en => {
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(en.x, en.y, 10, 0, Math.PI * 2);
            ctx.fill();

            // HP Bar
            ctx.fillStyle = 'red';
            ctx.fillRect(en.x - 10, en.y - 15, 20, 4);
            ctx.fillStyle = 'lime';
            ctx.fillRect(en.x - 10, en.y - 15, 20 * (en.hp / en.maxHp), 4);
        });

        frameRef.current = requestAnimationFrame(gameLoop);
    };

    useEffect(() => {
        if (gameState === 'playing') {
            frameRef.current = requestAnimationFrame(gameLoop);
        }
        return () => cancelAnimationFrame(frameRef.current);
    }, [gameState]);

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-gray-950 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-gray-500 mb-8 flex items-center gap-2"><ShieldAlert /> DEFENSE GRID</h1>

            <div className="flex gap-8 items-start">
                <div className="relative">
                    <canvas
                        ref={canvasRef}
                        width={GRID_W * CELL_SIZE}
                        height={GRID_H * CELL_SIZE}
                        onClick={placeTower}
                        className="bg-gray-900 border-4 border-gray-700 rounded-lg shadow-2xl cursor-cell"
                    />

                    {gameState === 'start' && (
                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                            <button onClick={startGame} className="bg-primary px-8 py-3 rounded font-bold text-white text-xl hover:scale-105">Initialize Defense</button>
                        </div>
                    )}
                    {gameState === 'gameover' && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                            <div className="text-4xl text-red-500 font-bold mb-4">BREACH DETECTED</div>
                            <div className="text-xl text-white mb-6">Wave Reached: {wave}</div>
                            <button onClick={startGame} className="bg-white text-black px-8 py-3 rounded font-bold flex items-center gap-2">
                                <RefreshCw /> Reboot System
                            </button>
                        </div>
                    )}
                </div>

                <div className="w-64 glass-panel p-6 rounded-xl border border-white/10 flex flex-col gap-6">
                    <div>
                        <div className="text-gray-500 text-xs uppercase">Integrity</div>
                        <div className={`text-4xl font-black ${lives < 10 ? 'text-red-500 animate-pulse' : 'text-green-500'}`}>{lives}%</div>
                    </div>
                    <div>
                        <div className="text-gray-500 text-xs uppercase">Resources</div>
                        <div className="text-4xl font-black text-yellow-400">${money}</div>
                    </div>
                    <div>
                        <div className="text-gray-500 text-xs uppercase">Incoming Wave</div>
                        <div className="text-4xl font-black text-white">{wave}</div>
                    </div>

                    <div className="bg-gray-800 p-4 rounded-lg mt-8">
                        <div className="text-xs text-gray-400 mb-2">Build Unit</div>
                        <button
                            disabled={money < 50}
                            className={`w-full py-3 bg-blue-600 rounded font-bold text-white flex items-center justify-center gap-2 ${money < 50 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-500'}`}
                        >
                            <Zap size={16} /> Turret ($50)
                        </button>
                        <div className="text-[10px] text-gray-500 mt-2 text-center">Click Map to Place</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
