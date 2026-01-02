"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Map } from 'lucide-react';

const COLS = 21; // Must be odd for recursive backtracker
const ROWS = 15;
const CELL_SIZE = 30;

export default function MazeRunner() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [grid, setGrid] = useState<number[][]>([]); // 0: Wall, 1: Path, 2: Start, 3: End
    const [player, setPlayer] = useState({ r: 1, c: 1 });
    const [won, setWon] = useState(false);

    // Grid Ref for loop access without dependency mess
    const gridRef = useRef<number[][]>([]);

    useEffect(() => {
        initGame();
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    const initGame = () => {
        // Generate Maze (Recursive Backtracker)
        const maze = Array(ROWS).fill(0).map(() => Array(COLS).fill(0));

        const stack = [{ r: 1, c: 1 }];
        maze[1][1] = 1;

        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            const neighbors = [];

            // Directions: Up, Right, Down, Left (jump 2)
            const dirs = [[-2, 0], [0, 2], [2, 0], [0, -2]];

            for (const [dr, dc] of dirs) {
                const nr = current.r + dr;
                const nc = current.c + dc;
                if (nr > 0 && nr < ROWS - 1 && nc > 0 && nc < COLS - 1 && maze[nr][nc] === 0) {
                    neighbors.push({ r: nr, c: nc, dr, dc });
                }
            }

            if (neighbors.length > 0) {
                const next = neighbors[Math.floor(Math.random() * neighbors.length)];
                // Carve path
                maze[current.r + next.dr / 2][current.c + next.dc / 2] = 1;
                maze[next.r][next.c] = 1;
                stack.push({ r: next.r, c: next.c });
            } else {
                stack.pop();
            }
        }

        // Set End Point
        maze[ROWS - 2][COLS - 2] = 3;

        setGrid(maze);
        gridRef.current = maze;
        setPlayer({ r: 1, c: 1 });
        setWon(false);
        draw(maze, { r: 1, c: 1 });
    };

    const handleKey = (e: KeyboardEvent) => {
        if (!gridRef.current.length) return;

        let dr = 0, dc = 0;
        if (e.key === 'ArrowUp') dr = -1;
        if (e.key === 'ArrowDown') dr = 1;
        if (e.key === 'ArrowLeft') dc = -1;
        if (e.key === 'ArrowRight') dc = 1;

        if (dr !== 0 || dc !== 0) {
            setPlayer(prev => {
                const nr = prev.r + dr;
                const nc = prev.c + dc;
                if (gridRef.current[nr][nc] !== 0) { // Not wall
                    if (gridRef.current[nr][nc] === 3) setWon(true);
                    draw(gridRef.current, { r: nr, c: nc });
                    return { r: nr, c: nc };
                }
                return prev;
            });
        }
    };

    const draw = (curGrid: number[][], curPlayer: { r: number, c: number }) => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (curGrid[r][c] === 0) {
                    ctx.fillStyle = '#27272a'; // Wall
                    ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                    ctx.strokeStyle = '#3f3f46';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                } else if (curGrid[r][c] === 3) {
                    ctx.fillStyle = '#10b981'; // Goal
                    ctx.fillRect(c * CELL_SIZE + 5, r * CELL_SIZE + 5, CELL_SIZE - 10, CELL_SIZE - 10);
                } else {
                    // Path - nice darker path
                    ctx.fillStyle = '#09090b';
                    ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                }
            }
        }

        // Player
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(curPlayer.c * CELL_SIZE + CELL_SIZE / 2, curPlayer.r * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    };

    useEffect(() => {
        if (grid.length) draw(grid, player);
    }, [grid, player]);

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center bg-black relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-mono text-amber-500 mb-8 flex items-center gap-2"><Map /> MAZE RUNNER</h1>

            <div className="relative border-4 border-amber-900 rounded-lg">
                <canvas ref={canvasRef} width={COLS * CELL_SIZE} height={ROWS * CELL_SIZE} />

                {won && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm">
                        <div className="text-4xl text-green-400 font-bold mb-4">EXIT FOUND</div>
                        <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105">
                            <RefreshCw /> Generate New Maze
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-4 text-amber-500/50 text-sm">Use Arrow Keys to Navigate</div>
        </div>
    );
}
