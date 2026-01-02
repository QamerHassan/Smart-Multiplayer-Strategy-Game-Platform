"use client";

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text, Html, Line, Trail, PerspectiveCamera, Sparkles as DreiSparkles } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Scanline } from '@react-three/postprocessing';
import { Rocket, Crosshair, Shield, Zap } from 'lucide-react';

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import soundManager from '@/lib/SoundManager';

interface GameState {
    tick: number;
    nodes: Node[];
    fleets: Fleet[];
    hazards: MapHazard[];
    players: PlayerState[];
}

interface PlayerState {
    connectionId: string;
    username: string;
    team: string;
    researchPoints: number;
    technologies: string[];
}

interface MapHazard {
    type: string;
    x: number;
    y: number;
    radius: number;
}


interface Node {
    id: string;
    owner: string;
    strength: number;
    maxStrength: number;
    x: number;
    y: number;
    radius: number;
    effects?: Record<string, number>;
}


interface Fleet {
    id: string;
    owner: string;
    strength: number;
    sourceNodeId: string;
    targetNodeId: string;
    progress: number;
    type?: string;
}

interface GalaxyBoardProps {
    gameState: GameState | null;
    playerId: string | null;
    onMove: (sourceId: string, targetId: string, type: string) => void;

    targetingMode?: boolean;
    onTargetSelect?: (nodeId: string) => void;
}

// Convert 2D game coords to 3D space
const mapPos = (x: number, y: number) => {
    return [(x - 400) * 0.05, -(y - 300) * 0.05, 0] as [number, number, number];
};

const TargetingLine = ({ start, end }: { start: [number, number, number], end: [number, number, number] }) => {
    return (
        <Line
            points={[start, end]}
            color="#00ffff"
            lineWidth={3}
            dashed
            dashScale={10}
            dashSize={0.5}
            dashOffset={0}
            opacity={0.8}
            transparent
        />
    );
};


const Planet = ({ node, isSelected, isDragTarget, onSelect, isOwner, isEnemy, isNeutral, isHidden, triggerShockwave }: {
    node: Node,
    isSelected: boolean,
    isDragTarget: boolean,
    onSelect: () => void,
    isOwner: boolean,
    isEnemy: boolean,
    isNeutral: boolean,
    isHidden: boolean,
    triggerShockwave: (x: number, y: number, color: string) => void
}) => {

    const meshRef = useRef<THREE.Group>(null);
    const ringRef = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);
    const [lastOwner, setLastOwner] = useState(node.owner);
    const position = mapPos(node.x, node.y);

    useEffect(() => {
        if (node.owner !== lastOwner && lastOwner !== 'Unknown') {
            const color = node.owner === 'Alliance' ? '#44ccff' : node.owner === 'Axis' ? '#ff44aa' : '#ffffff';
            triggerShockwave(node.x, node.y, color);
            setLastOwner(node.owner);
            if (node.owner !== 'Neutral') soundManager.playUI(); // Play feedback on capture
        }
    }, [node.owner, lastOwner, node.x, node.y, triggerShockwave]);

    // Cyberpunk Colors
    const baseColor = isHidden ? '#111' : isOwner ? '#00ffff' : isEnemy ? '#ff00ff' : '#aaaaaa';
    const glowColor = isHidden ? '#000' : isOwner ? '#00bfff' : isEnemy ? '#ff1493' : '#ffffff';

    useFrame((state, delta) => {
        if (meshRef.current) {
            // Hover Float
            meshRef.current.position.y = position[1] + (hovered ? Math.sin(state.clock.elapsedTime * 4) * 0.1 : 0);
            meshRef.current.rotation.y += 0.005;
        }
        if (ringRef.current) {
            ringRef.current.rotation.z += 0.01;
            // Pulsing effect
            const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
            ringRef.current.scale.set(pulse, pulse, pulse);
            if (isSelected) ringRef.current.rotation.x += delta;
        }
    });

    const isFlareActive = !isHidden && node.effects && node.effects['SolarFlare'] > 0;
    const isEmped = !isHidden && node.effects && node.effects['EMP'] > 0;

    return (
        <group position={position} ref={meshRef}>
            {/* Core Hologram */}
            <mesh
                onClick={(e) => { e.stopPropagation(); onSelect(); }}
                onPointerDown={(e) => { e.stopPropagation(); onSelect(); }}
                onPointerUp={(e) => { e.stopPropagation(); onSelect(); }}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}
            >
                {/* Icosahedron for Tech/Cyber look */}
                <icosahedronGeometry args={[isSelected ? 0.7 : 0.5, 0]} />
                <meshStandardMaterial
                    color={baseColor}
                    emissive={glowColor}
                    emissiveIntensity={isSelected || hovered ? 2 : 0.5}
                    wireframe={!isHidden}
                    transparent
                    opacity={isHidden ? 0.1 : 0.8}
                />
            </mesh>

            {/* Inner Core */}
            <mesh>
                <sphereGeometry args={[isSelected ? 0.4 : 0.25, 16, 16]} />
                <meshBasicMaterial color={baseColor} />
            </mesh>

            {/* Selection Ring */}
            {(isSelected || isDragTarget || hovered) && (
                <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.8, 0.85, 32]} />
                    <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} transparent opacity={0.6} />
                </mesh>
            )}

            {/* Range Field for Owner */}
            {isOwner && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[5.95, 6.0, 64]} />
                    <meshBasicMaterial color="#00ffff" opacity={0.05} transparent side={THREE.DoubleSide} />
                </mesh>
            )}

            {/* Effects Indicators */}
            {isEmped && (
                <Html position={[0, 1, 0]} center>
                    <Zap className="text-yellow-400 animate-pulse" size={24} />
                </Html>
            )}

            {/* Label UI */}
            <Html center distanceFactor={12} position={[0, -0.8, 0]}>
                <div className={`
                    pointer-events-none select-none px-3 py-1 rounded-sm border backdrop-blur-sm
                    flex flex-col items-center gap-0.5
                    transition-all duration-300
                    ${isHidden ? 'bg-black/80 border-gray-800' :
                        isOwner ? 'bg-cyan-950/80 border-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.3)]' :
                            isEnemy ? 'bg-fuchsia-950/80 border-fuchsia-500 shadow-[0_0_10px_rgba(232,121,249,0.3)]' :
                                'bg-gray-900/80 border-gray-600'}
                `}>
                    <div className={`text-[10px] uppercase font-mono tracking-widest ${isHidden ? 'text-gray-500' : isOwner ? 'text-cyan-300' : isEnemy ? 'text-fuchsia-300' : 'text-gray-300'}`}>
                        {isHidden ? 'UNKNOWN' : isNeutral ? 'NEUTRAL' : node.owner.substring(0, 8)}
                    </div>
                    <div className={`text-lg font-bold leading-none font-mono ${isHidden ? 'text-gray-600' : 'text-white'}`}>
                        {isHidden ? '??' : Math.floor(node.strength)}
                    </div>

                    {/* Health Bar */}
                    {!isHidden && (
                        <div className="w-full h-1 bg-black/50 mt-1 rounded-full overflow-hidden">
                            <div
                                className={`h-full ${isOwner ? 'bg-cyan-500' : isEnemy ? 'bg-fuchsia-500' : 'bg-gray-400'}`}
                                style={{ width: `${Math.min(100, (node.strength / node.maxStrength) * 100)}%` }}
                            />
                        </div>
                    )}
                </div>
            </Html>
        </group>
    );
};


// Particle Logic
interface ParticleData {
    id: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    color: string;
    size: number;
}

const Particles = ({ particles, setParticles }: { particles: ParticleData[], setParticles: React.Dispatch<React.SetStateAction<ParticleData[]>> }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state, delta) => {
        if (particles.length === 0) return;

        setParticles(prev => prev.map(p => ({
            ...p,
            x: p.x + p.vx * delta,
            y: p.y + p.vy * delta,
            z: p.z + p.vz * delta,
            life: p.life - delta * (p.id === -1 ? 2.5 : 1.5) // Trails fade faster
        })).filter(p => p.life > 0));

        if (!meshRef.current) return;

        particles.forEach((p, i) => {
            dummy.position.set(p.x, p.y, p.z);
            const scale = p.life * p.size;
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
            meshRef.current!.setColorAt(i, new THREE.Color(p.color));
        });

        if (meshRef.current.instanceMatrix) meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, 2000]}>
            <sphereGeometry args={[0.05, 4, 4]} />
            <meshBasicMaterial transparent opacity={0.8} blending={THREE.AdditiveBlending} />
        </instancedMesh>
    );
};

// Shockwave Effect
interface ShockwaveData {
    id: number;
    x: number;
    y: number;
    color: string;
    life: number; // 1 to 0
    maxSize: number;
}

const Shockwaves = ({ shockwaves, setShockwaves }: { shockwaves: ShockwaveData[], setShockwaves: React.Dispatch<React.SetStateAction<ShockwaveData[]>> }) => {
    useFrame((state, delta) => {
        if (shockwaves.length === 0) return;
        setShockwaves(prev => prev.map(s => ({
            ...s,
            life: s.life - delta * 1.5
        })).filter(s => s.life > 0));
    });

    return (
        <group>
            {shockwaves.map(s => (
                <mesh key={s.id} position={[s.x, s.y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={(1 - s.life) * s.maxSize}>
                    <ringGeometry args={[0.9, 1.0, 64]} />
                    <meshBasicMaterial
                        color={s.color}
                        transparent
                        opacity={s.life * 0.8}
                        blending={THREE.AdditiveBlending}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            ))}
        </group>
    );
};


// Fleet Ship with onDestroy trigger
const FleetShip = ({ fleet, nodes, playerId, onArrive, setParticles }: { fleet: Fleet, nodes: Node[], playerId: string | null, onArrive: (x: number, y: number, z: number, color: string) => void, setParticles: any }) => {
    const source = nodes.find(n => n.id === fleet.sourceNodeId);
    const target = nodes.find(n => n.id === fleet.targetNodeId);
    const posRef = useRef<[number, number, number]>([0, 0, 0]);
    const trailTimer = useRef(0);

    useEffect(() => {
        // Play fleet launch sound when component mounts
        soundManager.play('fleet', 0.3);

        return () => {
            const [x, y, z] = posRef.current;
            const color = fleet.owner === playerId ? '#00ffff' : '#ff00ff';
            onArrive(x, y, z, color);
            // Play explosion sound when fleet arrives
            soundManager.play('explosion', 0.4);
        };
    }, []);

    useFrame((state, delta) => {
        if (source && target) {
            const start = mapPos(source.x, source.y);
            const end = mapPos(target.x, target.y);
            const x = start[0] + (end[0] - start[0]) * fleet.progress;
            const y = start[1] + (end[1] - start[1]) * fleet.progress;
            const z = start[2] + (end[2] - start[2]) * fleet.progress;
            posRef.current = [x, y, z];

            // Add trail particles
            trailTimer.current += delta;
            if (trailTimer.current > 0.1) {
                trailTimer.current = 0;
                const color = fleet.owner === playerId ? '#00ffff' : '#ff00ff';
                setParticles((prev: any) => [
                    ...prev.slice(-1000), // Cap particles
                    {
                        id: -1, // Special ID for trails
                        x, y, z,
                        vx: (Math.random() - 0.5) * 0.5,
                        vy: (Math.random() - 0.5) * 0.5,
                        vz: (Math.random() - 0.5) * 0.5,
                        life: 0.5,
                        color,
                        size: 0.8
                    }
                ]);
            }
        }
    });

    if (!source || !target) return null;

    const start = mapPos(source.x, source.y);
    const end = mapPos(target.x, target.y);
    const x = start[0] + (end[0] - start[0]) * fleet.progress;
    const y = start[1] + (end[1] - start[1]) * fleet.progress;
    const z = start[2] + (end[2] - start[2]) * fleet.progress;

    const isInterceptor = fleet.type === 'Interceptor';
    const isCruiser = fleet.type === 'Cruiser';

    // Visuals
    let color = fleet.owner === playerId ? '#00ffff' : '#ff00ff';
    let trailColor = fleet.owner === playerId ? '#00aaaa' : '#aa00aa';

    return (
        <group position={[x, y, z]}>
            <Trail width={isCruiser ? 0.6 : 0.3} length={3} color={trailColor} attenuation={(t) => t * t}>
                <mesh rotation={[0, 0, Math.atan2(end[1] - start[1], end[0] - start[0])]}>
                    {isInterceptor ? <coneGeometry args={[0.1, 0.4, 4]} /> :
                        isCruiser ? <boxGeometry args={[0.3, 0.3, 0.6]} /> :
                            <dodecahedronGeometry args={[0.15, 0]} />}
                    <meshStandardMaterial
                        color={color}
                        emissive={color}
                        emissiveIntensity={2}
                    />
                </mesh>
            </Trail>
        </group>
    );
};

export default function GalaxyBoard({ gameState, playerId, onMove, targetingMode = false, onTargetSelect }: GalaxyBoardProps) {
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [dragSourceId, setDragSourceId] = useState<string | null>(null);
    const [dragTargetId, setDragTargetId] = useState<string | null>(null);
    const [mousePos, setMousePos] = useState<[number, number, number] | null>(null);
    const [selectedFleetType, setSelectedFleetType] = useState<string>('Standard');
    const [particles, setParticles] = useState<ParticleData[]>([]);
    const [shockwaves, setShockwaves] = useState<ShockwaveData[]>([]);
    const shockwaveId = useRef(0);

    const triggerShockwave = useCallback((x: number, y: number, color: string, maxSize = 12) => {
        setShockwaves(prev => [...prev, {
            id: shockwaveId.current++,
            x, y, color, life: 1.0, maxSize
        }]);
    }, []);

    // Ambient Lighting dominated by teams
    const currentNodes = gameState?.nodes || [];
    const allianceNodes = currentNodes.filter(n => n.owner === 'Alliance').length;
    const axisNodes = currentNodes.filter(n => n.owner === 'Axis').length;
    const neutralNodes = currentNodes.filter(n => n.owner === 'Neutral').length;
    const total = currentNodes.length || 1;

    const ambientColor = new THREE.Color('#444466');
    if (allianceNodes > axisNodes) ambientColor.lerp(new THREE.Color('#226688'), (allianceNodes - axisNodes) / total);
    else if (axisNodes > allianceNodes) ambientColor.lerp(new THREE.Color('#882244'), (axisNodes - allianceNodes) / total);


    const handleExplosion = (x: number, y: number, z: number, color: string) => {
        const count = 12;
        const newParticles: ParticleData[] = [];
        for (let i = 0; i < count; i++) {
            newParticles.push({
                id: Math.random(),
                x, y, z,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                vz: (Math.random() - 0.5) * 4,
                life: 1.0,
                color: color,
                size: Math.random() * 2 + 1
            });
        }
        setParticles(prev => [...prev, ...newParticles]);
    };

    const handleNodeClick = (id: string) => {
        if (targetingMode) {
            if (onTargetSelect) onTargetSelect(id);
            return;
        }

        if (selectedNodeId === null) {
            const node = gameState?.nodes.find(n => n.id === id);
            if (node && node.owner === playerId) {
                setSelectedNodeId(id);
            }
        } else {
            if (selectedNodeId === id) {
                setSelectedNodeId(null);
            } else {
                onMove(selectedNodeId, id, selectedFleetType);
                setSelectedNodeId(null);
            }

        }
    };

    const handlePointerDown = (id: string) => {
        if (targetingMode) return;
        const node = gameState?.nodes.find(n => n.id === id);
        if (node && node.owner === playerId) {
            setDragSourceId(id);
        }
    };

    const handlePointerUp = (id: string) => {
        if (dragSourceId && dragSourceId !== id) {
            onMove(dragSourceId, id, selectedFleetType);
        }
        setDragSourceId(null);
        setDragTargetId(null);
        setMousePos(null);
    };

    // Helper component to track mouse in 3D space
    const MouseTracker = () => {
        useFrame((state) => {
            if (!dragSourceId) return;
            const vec = new THREE.Vector3(state.mouse.x, state.mouse.y, 0);
            vec.unproject(state.camera);
            const dir = vec.sub(state.camera.position).normalize();
            const distance = -state.camera.position.z / dir.z;
            const pos = state.camera.position.clone().add(dir.multiplyScalar(distance));
            setMousePos([pos.x, pos.y, pos.z]);
        });
        return null;
    };

    // Screen Shake Logic (Ref-based for performance and R3F lifecycle)
    const shakeRef = useRef(0);

    const triggerShake = useCallback((intensity = 0.5) => {
        shakeRef.current = Math.min(1.0, shakeRef.current + intensity);
    }, []);

    const CameraRig = () => {
        useFrame((state, delta) => {
            if (shakeRef.current > 0) {
                state.camera.position.x += (Math.random() - 0.5) * shakeRef.current;
                state.camera.position.y += (Math.random() - 0.5) * shakeRef.current;
                // Decay the shake
                shakeRef.current = Math.max(0, shakeRef.current - delta * 5);
            }
        });
        return null;
    };

    if (!gameState) return <div className="text-white text-center font-mono animate-pulse mt-20">INITIALIZING NEURAL LINK...</div>;

    return (
        <div className="w-full h-full absolute inset-0 bg-[#050510]">
            <Canvas camera={{ position: [0, 0, 30], fov: 60 }} dpr={[1, 2]}>
                <color attach="background" args={['#020205']} />

                <CameraRig />
                <MouseTracker />

                {/* Lighting */}
                <ambientLight intensity={0.4} color={ambientColor} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#4f46e5" />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#c026d3" />

                {/* Background */}
                <Stars radius={150} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />
                <DreiSparkles count={200} scale={40} size={2} speed={0.4} opacity={0.5} color="#4f46e5" />

                <gridHelper args={[200, 50]} position={[0, 0, -5]} rotation={[Math.PI / 2, 0, 0]}>
                    <meshBasicMaterial color="#303040" transparent opacity={0.2} />
                </gridHelper>

                <OrbitControls enablePan={!dragSourceId} enableZoom={true} minDistance={10} maxDistance={80} maxPolarAngle={Math.PI / 1.5} />

                <Particles particles={particles} setParticles={setParticles} />
                <Shockwaves shockwaves={shockwaves} setShockwaves={setShockwaves} />

                {/* Drag Visualization */}
                {dragSourceId && mousePos && (
                    <TargetingLine
                        start={mapPos(gameState.nodes.find(n => n.id === dragSourceId)!.x, gameState.nodes.find(n => n.id === dragSourceId)!.y)}
                        end={mousePos}
                    />
                )}

                {/* Nodes */}
                {gameState.nodes.map(node => (
                    <Planet
                        key={node.id}
                        node={node}
                        isSelected={selectedNodeId === node.id || dragSourceId === node.id}
                        isDragTarget={dragTargetId === node.id}
                        onSelect={() => handleNodeClick(node.id)}
                        isOwner={node.owner === playerId || (gameState?.players.find(p => p.username === playerId)?.team === node.owner && node.owner !== 'Neutral')}
                        isEnemy={node.owner !== 'Neutral' && node.owner !== playerId && gameState?.players.find(p => p.username === playerId)?.team !== node.owner}
                        isNeutral={node.owner === 'Neutral'}
                        isHidden={node.owner === 'Unknown'}
                        triggerShockwave={(x, y, color) => {
                            triggerShockwave(x, y, color);
                            triggerShake(0.3);
                        }}
                    />
                ))}

                {/* Fleets */}
                {gameState.fleets.map(fleet => (
                    <FleetShip
                        key={fleet.id}
                        fleet={fleet}
                        nodes={gameState.nodes}
                        playerId={playerId}
                        onArrive={handleExplosion}
                        setParticles={setParticles}
                    />
                ))}

                {/* Connection Lines */}
                {gameState.nodes.map((n1, i) =>
                    gameState.nodes.slice(i + 1).map(n2 => {
                        const dist = Math.sqrt(Math.pow(n1.x - n2.x, 2) + Math.pow(n1.y - n2.y, 2));
                        if (dist < 200) {
                            return (
                                <Line
                                    key={`${n1.id}-${n2.id}`}
                                    points={[mapPos(n1.x, n1.y), mapPos(n2.x, n2.y)]}
                                    color="#4f46e5"
                                    opacity={0.05}
                                    transparent
                                    lineWidth={1}
                                />
                            )
                        }
                        return null;
                    })
                )}

                {/* Cyberpunk Post Processing */}
                <EffectComposer>
                    <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} height={300} intensity={1.5} />
                    <ChromaticAberration offset={new THREE.Vector2(0.002, 0.002)} />
                    <Vignette eskil={false} offset={0.1} darkness={1.1} />
                    <Scanline density={1.5} opacity={0.05} />
                </EffectComposer>

            </Canvas>

            {/* Fleet Type Selector (HUD Style) */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-4">
                {[
                    { id: 'Standard', icon: Rocket, color: 'text-cyan-400', desc: 'Balanced' },
                    { id: 'Bomber', icon: Crosshair, color: 'text-red-500', desc: 'High Dmg' },
                    { id: 'Guardian', icon: Shield, color: 'text-green-500', desc: 'High Def' }
                ].map(type => (
                    <button
                        key={type.id}
                        onClick={() => setSelectedFleetType(type.id)}
                        className={`
                            group relative p-3 rounded-lg border transition-all duration-300 backdrop-blur-md
                            ${selectedFleetType === type.id
                                ? 'bg-cyan-950/50 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)] translate-x-2'
                                : 'bg-black/40 border-white/10 hover:border-white/30 hover:bg-white/5'}
                        `}
                    >
                        <type.icon size={24} className={`${type.color} ${selectedFleetType === type.id ? 'animate-pulse' : ''}`} />

                        {/* Tooltip */}
                        <div className="absolute left-full top-0 ml-4 px-3 py-2 bg-black/90 border border-white/20 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                            <div className="text-xs font-bold text-white uppercase tracking-wider">{type.id}</div>
                            <div className="text-[10px] text-gray-400">{type.desc}</div>
                        </div>
                    </button>
                ))}
            </div>

            {/* Scanlines Overlay for UI */}
            <div className="absolute inset-0 pointer-events-none bg-[url('/scanlines.png')] opacity-5 mix-blend-overlay"></div>
        </div>
    );
}
