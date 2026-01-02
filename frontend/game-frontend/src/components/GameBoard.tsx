"use client";

import { useEffect, useRef, useState } from 'react';

interface Node {
    id: number;
    x: number;
    y: number;
    owner: string;
    strength: number;
}

interface GameState {
    nodes: Node[];
}

export default function GameBoard({ gameState, onMove }: { gameState: GameState, onMove: (from: number, to: number) => void }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [selectedNode, setSelectedNode] = useState<number | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Nodes
        gameState.nodes.forEach(node => {
            // Draw Glow
            const gradient = ctx.createRadialGradient(node.x, node.y, 5, node.x, node.y, 40);
            const color = node.owner === 'Red' ? 'rgba(239, 68, 68, 0.3)' :
                node.owner === 'Blue' ? 'rgba(59, 130, 246, 0.3)' :
                    'rgba(156, 163, 175, 0.3)';
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, 'rgba(0,0,0,0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 40, 0, Math.PI * 2);
            ctx.fill();

            // Draw Core
            ctx.beginPath();
            ctx.arc(node.x, node.y, 20, 0, Math.PI * 2);
            ctx.fillStyle = node.owner === 'Red' ? '#ef4444' :
                node.owner === 'Blue' ? '#3b82f6' :
                    '#9ca3af';
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.fillStyle;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Draw selection ring
            if (selectedNode === node.id) {
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(node.x, node.y, 25, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Draw Strength Text
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(Math.floor(node.strength).toString(), node.x, node.y + 5);
        });

    }, [gameState, selectedNode]);

    const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const clickedNode = gameState.nodes.find(n =>
            Math.sqrt((n.x - x) ** 2 + (n.y - y) ** 2) < 30
        );

        if (clickedNode) {
            if (selectedNode === null) {
                setSelectedNode(clickedNode.id);
            } else {
                if (selectedNode !== clickedNode.id) {
                    onMove(selectedNode, clickedNode.id);
                }
                setSelectedNode(null);
            }
        } else {
            setSelectedNode(null);
        }
    };

    return (
        <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onClick={handleClick}
            className="w-full h-full cursor-crosshair"
        />
    );
}
