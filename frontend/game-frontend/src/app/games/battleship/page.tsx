"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Crosshair, RefreshCw, Anchor } from 'lucide-react';

const BOARD_SIZE = 10;
const SHIPS = [
    { name: 'Carrier', size: 5 },
    { name: 'Battleship', size: 4 },
    { name: 'Cruiser', size: 3 },
    { name: 'Submarine', size: 3 },
    { name: 'Destroyer', size: 2 },
];

type CellState = 'empty' | 'ship' | 'hit' | 'miss';

export default function Battleship() {
    const router = useRouter();
    const [playerBoard, setPlayerBoard] = useState<CellState[][]>([]);
    const [aiBoard, setAiBoard] = useState<CellState[][]>([]);
    const [playerShips, setPlayerShips] = useState<any[]>([]); // Track ship coords
    const [aiShips, setAiShips] = useState<any[]>([]);
    const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameover'>('setup');
    const [turn, setTurn] = useState<'player' | 'ai'>('player');
    const [winner, setWinner] = useState('');
    const [setupOrientation, setSetupOrientation] = useState<'h' | 'v'>('h');
    const [log, setLog] = useState<string[]>(['System online. Deploy fleet.']);

    useEffect(() => {
        initGame();
    }, []);

    const initBoard = () => Array(BOARD_SIZE).fill('empty').map(() => Array(BOARD_SIZE).fill('empty'));

    const initGame = () => {
        setPlayerBoard(initBoard());
        setAiBoard(initBoard());
        setPlayerShips([]);
        setAiShips([]); // Will place AI ships immediately for now or at start
        setGameState('setup');
        setTurn('player');
        setLog(['System online. Deploy fleet.']);
    };

    const placeAiShips = () => {
        const board = initBoard();
        const ships: any[] = [];

        SHIPS.forEach(ship => {
            let placed = false;
            while (!placed) {
                const r = Math.floor(Math.random() * BOARD_SIZE);
                const c = Math.floor(Math.random() * BOARD_SIZE);
                const isVertical = Math.random() > 0.5;

                if (canPlaceShip(board, r, c, ship.size, isVertical)) {
                    placeShipOnBoard(board, r, c, ship.size, isVertical, 'ship');
                    ships.push({ ...ship, hits: 0 }); // Simplified tracking
                    placed = true;
                }
            }
        });
        setAiBoard(board);
        setAiShips(ships);
    };

    const canPlaceShip = (b: CellState[][], r: number, c: number, size: number, isVertical: boolean) => {
        if (isVertical) {
            if (r + size > BOARD_SIZE) return false;
            for (let i = 0; i < size; i++) if (b[r + i][c] !== 'empty') return false;
        } else {
            if (c + size > BOARD_SIZE) return false;
            for (let i = 0; i < size; i++) if (b[r][c + i] !== 'empty') return false;
        }
        return true;
    };

    const placeShipOnBoard = (b: CellState[][], r: number, c: number, size: number, isVertical: boolean, type: CellState) => {
        if (isVertical) {
            for (let i = 0; i < size; i++) b[r + i][c] = type;
        } else {
            for (let i = 0; i < size; i++) b[r][c + i] = type;
        }
    };

    const handleSetupClick = (r: number, c: number) => {
        if (gameState !== 'setup') return;

        const currentShipIndex = playerShips.length;
        if (currentShipIndex >= SHIPS.length) return;

        const ship = SHIPS[currentShipIndex];
        const isVertical = setupOrientation === 'v';

        if (canPlaceShip(playerBoard, r, c, ship.size, isVertical)) {
            const newBoard = [...playerBoard.map(row => [...row])];
            placeShipOnBoard(newBoard, r, c, ship.size, isVertical, 'ship');
            setPlayerBoard(newBoard);
            setPlayerShips([...playerShips, ship]);

            if (currentShipIndex + 1 >= SHIPS.length) {
                setGameState('playing');
                placeAiShips();
                setLog(l => [...l, "Fleet deployed. Combat systems engaged."]);
            }
        }
    };

    const handleAttack = (r: number, c: number) => {
        if (gameState !== 'playing' || turn !== 'player') return;

        // Check if already hit
        if (aiBoard[r][c] === 'hit' || aiBoard[r][c] === 'miss') return;

        const newAiBoard = [...aiBoard.map(row => [...row])];
        if (newAiBoard[r][c] === 'ship') {
            newAiBoard[r][c] = 'hit';
            setLog(l => [...l, `TARGET HIT AT [${r},${c}]!`]);
            checkWin(newAiBoard, 'player');
        } else {
            newAiBoard[r][c] = 'miss';
            setLog(l => [...l, `Shot missed at [${r},${c}].`]);
            setTurn('ai');
            setTimeout(aiTurn, 1000);
        }
        setAiBoard(newAiBoard);
    };

    const aiTurn = () => {
        // Simple random AI for now
        let r: number = 0, c: number = 0;
        let attempts = 0;
        const tempBoard = [...playerBoard]; // Need ref to current state logic? Closure check. 
        // Need to use functional update or ref if inside timeout/closure issues.
        // For simplicity in this structure component re-render will handle, but accessing state in timeout needs care.
        // We'll trust React state for re-render cycle flow or use functional state update.

        setPlayerBoard(prevBoard => {
            const newBoard = [...prevBoard.map(row => [...row])];

            // Find valid move
            do {
                r = Math.floor(Math.random() * BOARD_SIZE);
                c = Math.floor(Math.random() * BOARD_SIZE);
                attempts++;
            } while ((newBoard[r][c] === 'hit' || newBoard[r][c] === 'miss') && attempts < 100);

            if (newBoard[r][c] === 'ship') {
                newBoard[r][c] = 'hit';
                setLog(l => [...l, `WARNING: HULL BREACH AT [${r},${c}]!`]);
                checkWin(newBoard, 'ai');
                // AI gets another turn on hit? Standard rules say yes. Let's say no for simplicity/balance vs Player.
                setTurn('player');
            } else {
                newBoard[r][c] = 'miss';
                setLog(l => [...l, `Enemy fire missed.`]);
                setTurn('player');
            }
            return newBoard;
        });
    };

    const checkWin = (board: CellState[][], player: string) => {
        const hasShips = board.some(row => row.includes('ship'));
        if (!hasShips) {
            setGameState('gameover');
            setWinner(player);
            setLog(l => [...l, `GAME OVER. ${player === 'player' ? 'VICTORY' : 'DEFEAT'}.`]);
        }
    };

    return (
        <div className="min-h-screen p-4 flex flex-col items-center justify-center bg-slate-950 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-black pointer-events-none"></div>

            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>

            <h1 className="text-4xl font-black text-cyan-500 tracking-widest mb-8">FLEET WARFARE</h1>

            <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
                {/* Player Board */}
                <div className="flex flex-col items-center">
                    <div className="mb-4 text-cyan-400 font-mono text-sm uppercase tracking-widest flex items-center gap-2">
                        <Anchor size={16} /> Friendly Waters
                    </div>
                    <div className="grid grid-cols-10 gap-1 bg-slate-900 border border-slate-700 p-2">
                        {playerBoard.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`p-${r}-${c}`}
                                onClick={() => handleSetupClick(r, c)}
                                className={`
                                    w-8 h-8 flex items-center justify-center text-xs relative
                                    ${cell === 'empty' ? 'bg-slate-800' : ''}
                                    ${cell === 'ship' ? 'bg-cyan-600 border border-cyan-400' : ''}
                                    ${cell === 'hit' ? 'bg-red-600 animate-pulse' : ''}
                                    ${cell === 'miss' ? 'bg-slate-700' : ''}
                                    ${gameState === 'setup' ? 'cursor-crosshair hover:bg-slate-700' : ''}
                                `}
                            >
                                {cell === 'hit' && '💥'}
                                {cell === 'miss' && '•'}
                            </div>
                        )))}
                    </div>
                </div>

                {/* Status / Log */}
                <div className="w-64 h-[400px] flex flex-col gap-4">
                    {gameState === 'setup' && (
                        <div className="glass-panel p-4 rounded-lg border border-cyan-500/30">
                            <div className="text-cyan-400 font-bold mb-2">DEPLOY PHASE</div>
                            <div className="text-sm text-gray-400 mb-4">Placing: {SHIPS[playerShips.length]?.name || 'Ready'}</div>
                            <button
                                onClick={() => setSetupOrientation(o => o === 'h' ? 'v' : 'h')}
                                className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs py-2 rounded mb-2 border border-white/10"
                            >
                                Rotate: {setupOrientation === 'h' ? 'Horizontal' : 'Vertical'}
                            </button>
                        </div>
                    )}

                    {gameState === 'playing' && (
                        <div className="glass-panel p-4 rounded-lg border border-red-500/30 text-center">
                            <div className="text-xs text-red-500 uppercase tracking-widest mb-1">Status</div>
                            <div className="text-2xl font-bold text-white animate-pulse">
                                {turn === 'player' ? 'AWAITING ORDER' : 'INCOMING FIRE'}
                            </div>
                        </div>
                    )}

                    <div className="flex-1 bg-black/50 rounded-lg p-4 text-xs font-mono text-green-400 overflow-y-auto border border-green-500/20 shadow-[inset_0_0_20px_rgba(0,0,0,1)]">
                        {log.slice(-12).map((l, i) => (
                            <div key={i} className="mb-1 opacity-80">&gt; {l}</div>
                        ))}
                    </div>
                </div>

                {/* AI Board */}
                <div className="flex flex-col items-center">
                    <div className="mb-4 text-red-400 font-mono text-sm uppercase tracking-widest flex items-center gap-2">
                        <Crosshair size={16} /> Hostile Sector
                    </div>
                    <div className={`grid grid-cols-10 gap-1 bg-slate-900 border border-slate-700 p-2 ${turn === 'player' && gameState === 'playing' ? '' : 'opacity-50 pointer-events-none'}`}>
                        {aiBoard.map((row, r) => row.map((cell, c) => (
                            <div
                                key={`ai-${r}-${c}`}
                                onClick={() => handleAttack(r, c)}
                                className={`
                                    w-8 h-8 flex items-center justify-center text-xs relative transition-colors
                                    ${cell === 'empty' || cell === 'ship' ? 'bg-slate-800 hover:bg-red-900/50 cursor-crosshair' : ''}
                                    ${cell === 'hit' ? 'bg-red-500' : ''}
                                    ${cell === 'miss' ? 'bg-slate-700' : ''}
                                `}
                            >
                                {cell === 'hit' && '💥'}
                                {cell === 'miss' && '•'}
                            </div>
                        )))}
                    </div>
                </div>
            </div>

            {gameState === 'gameover' && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50">
                    <h1 className={`text-6xl font-black mb-8 ${winner === 'player' ? 'text-green-500' : 'text-red-500'}`}>
                        {winner === 'player' ? 'VICTORY' : 'DEFEAT'}
                    </h1>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform">
                        <RefreshCw size={20} /> Re-Initialize
                    </button>
                </div>
            )}
        </div>
    );
}
