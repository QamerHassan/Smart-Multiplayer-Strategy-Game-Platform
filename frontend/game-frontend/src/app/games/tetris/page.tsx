"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Box } from 'lucide-react';

const ROWS = 20;
const COLS = 10;
const SHAPES = [
    [[1, 1, 1, 1]], // I
    [[1, 1], [1, 1]], // O
    [[0, 1, 0], [1, 1, 1]], // T
    [[1, 0, 0], [1, 1, 1]], // L
    [[0, 0, 1], [1, 1, 1]], // J
    [[0, 1, 1], [1, 1, 0]], // S
    [[1, 1, 0], [0, 1, 1]]  // Z
];
const COLORS = ['cyan', 'yellow', 'purple', 'orange', 'blue', 'green', 'red'];

export default function Tetris() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);

    // Refs for Loop
    const gridRef = useRef<string[][]>(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
    const pieceRef = useRef<any>(null); // { shape, x, y, color }
    const dropCounter = useRef(0);
    const lastTime = useRef(0);
    const reqRef = useRef(0);

    useEffect(() => {
        initGame();
        return () => cancelAnimationFrame(reqRef.current);
    }, []);

    useEffect(() => {
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [gameOver]);

    const initGame = () => {
        gridRef.current = Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
        setScore(0);
        setGameOver(false);
        spawnPiece();
        dropCounter.current = 0;
        lastTime.current = 0;
        reqRef.current = requestAnimationFrame(update);
    };

    const spawnPiece = () => {
        const id = Math.floor(Math.random() * SHAPES.length);
        const shape = SHAPES[id];
        pieceRef.current = {
            shape,
            x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
            y: 0,
            color: COLORS[id]
        };

        if (collide(gridRef.current, pieceRef.current)) {
            setGameOver(true);
        }
    };

    const collide = (grid: string[][], p: any) => {
        for (let r = 0; r < p.shape.length; r++) {
            for (let c = 0; c < p.shape[r].length; c++) {
                if (p.shape[r][c]) {
                    const ny = p.y + r;
                    const nx = p.x + c;
                    if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && grid[ny][nx])) return true;
                }
            }
        }
        return false;
    };

    const merge = () => {
        const p = pieceRef.current;
        const g = gridRef.current;
        for (let r = 0; r < p.shape.length; r++) {
            for (let c = 0; c < p.shape[r].length; c++) {
                if (p.shape[r][c]) {
                    if (p.y + r >= 0) g[p.y + r][p.x + c] = p.color;
                }
            }
        }

        // Clear Lines
        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (g[r].every(c => c)) {
                g.splice(r, 1);
                g.unshift(Array(COLS).fill(null));
                cleared++;
                r++; // Check same row again
            }
        }
        if (cleared) setScore(s => s + (cleared * 100));

        spawnPiece();
    };

    const rotate = () => {
        const p = pieceRef.current;
        const newShape = p.shape[0].map((val: any, index: number) => p.shape.map((row: any[]) => row[index]).reverse());
        const test = { ...p, shape: newShape };
        if (!collide(gridRef.current, test)) pieceRef.current = test;
        else {
            // Wall kicks simple
            if (!collide(gridRef.current, { ...test, x: test.x - 1 })) { pieceRef.current = { ...test, x: test.x - 1 }; return; }
            if (!collide(gridRef.current, { ...test, x: test.x + 1 })) { pieceRef.current = { ...test, x: test.x + 1 }; return; }
        }
    };

    const handleKey = (e: KeyboardEvent) => {
        if (gameOver) return;
        const p = pieceRef.current;
        if (e.key === 'ArrowLeft') {
            if (!collide(gridRef.current, { ...p, x: p.x - 1 })) p.x--;
        }
        if (e.key === 'ArrowRight') {
            if (!collide(gridRef.current, { ...p, x: p.x + 1 })) p.x++;
        }
        if (e.key === 'ArrowDown') {
            if (!collide(gridRef.current, { ...p, y: p.y + 1 })) p.y++;
            else merge();
        }
        if (e.key === 'ArrowUp') rotate();
    };

    const update = (time: number) => {
        if (gameOver) return;
        const dt = time - lastTime.current;
        lastTime.current = time;

        dropCounter.current += dt;
        if (dropCounter.current > 1000) {
            const p = pieceRef.current;
            if (!collide(gridRef.current, { ...p, y: p.y + 1 })) p.y++;
            else merge();
            dropCounter.current = 0;
        }

        draw();
        if (!gameOver) reqRef.current = requestAnimationFrame(update);
    };

    const draw = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // BG
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 300, 600);

        // Grid
        gridRef.current.forEach((row, r) => row.forEach((color, c) => {
            if (color) {
                ctx.fillStyle = color;
                ctx.fillRect(c * 30, r * 30, 29, 29);
            }
        }));

        // Piece
        const p = pieceRef.current;
        if (p) {
            ctx.fillStyle = p.color;
            p.shape.forEach((row: any[], r: number) => row.forEach((val, c) => {
                if (val) ctx.fillRect((p.x + c) * 30, (p.y + r) * 30, 29, 29);
            }));
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-cyan-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-cyan-400 mb-8 flex items-center gap-2"><Box /> ORBITAL STACK</h1>

            <div className="relative border-4 border-cyan-900 rounded bg-slate-900">
                <canvas ref={canvasRef} width={300} height={600} />
                {gameOver && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                        <div className="text-4xl text-red-500 font-bold mb-4">STACK OVERFLOW</div>
                        <div className="text-white text-xl mb-6">Score: {score}</div>
                        <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2">
                            <RefreshCw /> Reboot
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
