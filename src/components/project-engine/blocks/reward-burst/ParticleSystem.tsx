import { useEffect, useState } from 'react';
import type { TierVisual } from './tier-config';

interface Particle {
    id: number;
    x: number;
    y: number;
    color: string;
    size: number;
    angle: number;
    velocity: number;
    delay: number;
    type: 'dot' | 'confetti';
    rotation: number;
}

function generateParticles(visual: TierVisual): Particle[] {
    const particles: Particle[] = [];
    for (let i = 0; i < visual.particleCount; i++) {
        const isConfetti = visual.confetti && i % 3 === 0;
        particles.push({
            id: i,
            x: 50 + (Math.random() - 0.5) * 10,
            y: 50 + (Math.random() - 0.5) * 10,
            color: visual.particleColors[Math.floor(Math.random() * visual.particleColors.length)],
            size: isConfetti ? 6 + Math.random() * 6 : 3 + Math.random() * 4,
            angle: Math.random() * 360,
            velocity: 40 + Math.random() * 80,
            delay: Math.random() * 0.3,
            type: isConfetti ? 'confetti' : 'dot',
            rotation: Math.random() * 360,
        });
    }
    return particles;
}

function generateEmptyParticles(): Particle[] {
    const particles: Particle[] = [];
    for (let i = 0; i < 8; i++) {
        particles.push({
            id: i,
            x: 50 + (Math.random() - 0.5) * 20,
            y: 45,
            color: 'rgba(150,150,150,0.4)',
            size: 8 + Math.random() * 12,
            angle: 250 + Math.random() * 40,
            velocity: 15 + Math.random() * 20,
            delay: Math.random() * 0.5,
            type: 'dot',
            rotation: 0,
        });
    }
    return particles;
}

interface ParticleSystemProps {
    visual?: TierVisual | null;
    isEmpty: boolean;
    active: boolean;
}

export function ParticleSystem({ visual, isEmpty, active }: ParticleSystemProps) {
    const [particles, setParticles] = useState<Particle[]>([]);

    useEffect(() => {
        if (!active) { setParticles([]); return; }
        if (isEmpty) {
            setParticles(generateEmptyParticles());
        } else if (visual) {
            setParticles(generateParticles(visual));
        }
    }, [active, isEmpty, visual]);

    if (!active || particles.length === 0) return null;

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            <style>{`
                @keyframes particle-burst {
                    0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
                    100% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)); opacity: 0; }
                }
                @keyframes smoke-rise {
                    0% { transform: translateY(0) scale(1); opacity: 0.4; }
                    100% { transform: translateY(-60px) scale(2); opacity: 0; }
                }
            `}</style>
            {particles.map((p) => {
                const rad = (p.angle * Math.PI) / 180;
                const tx = Math.cos(rad) * p.velocity;
                const ty = Math.sin(rad) * p.velocity;
                const style: React.CSSProperties = isEmpty
                    ? {
                        position: 'absolute',
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: p.size,
                        height: p.size,
                        borderRadius: '50%',
                        backgroundColor: p.color,
                        animation: `smoke-rise 1.5s ease-out ${p.delay}s forwards`,
                        filter: 'blur(3px)',
                    }
                    : {
                        position: 'absolute',
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: p.size,
                        height: p.type === 'confetti' ? p.size * 0.4 : p.size,
                        borderRadius: p.type === 'confetti' ? '2px' : '50%',
                        backgroundColor: p.color,
                        '--tx': `${tx}px`,
                        '--ty': `${ty}px`,
                        '--rot': `${p.rotation}deg`,
                        animation: `particle-burst 1s ease-out ${p.delay}s forwards`,
                    } as React.CSSProperties;

                return <div key={p.id} style={style} />;
            })}
        </div>
    );
}
