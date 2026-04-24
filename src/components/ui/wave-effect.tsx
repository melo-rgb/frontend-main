
import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Octahedron, Cylinder, MeshTransmissionMaterial, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

// Material Prop Presets for Reuse
const MATERIAL_PROPS = {
    backside: true,
    backsideThickness: 0.5,
    samples: 16,
    thickness: 2,
    roughness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0,
    transmission: 1,
    ior: 2.0,
    chromaticAberration: 1.5, // High rainbow
    anisotropy: 1,
    distortion: 0.2,
    distortionScale: 0.3,
    temporalDistortion: 0.1,
    attenuationDistance: 0.5,
    attenuationColor: "#ffffff"
};

function CrystalShard({ position, rotation, scale, color, type = 'shard' }: { position: [number, number, number], rotation: [number, number, number], scale: [number, number, number], color?: string, type?: 'shard' | 'gem' }) {
    const meshRef = useRef<THREE.Mesh>(null!);

    useFrame((state) => {
        if (meshRef.current) {
            // Very subtle float rotation
            meshRef.current.rotation.x = rotation[0] + Math.sin(state.clock.getElapsedTime() * 0.2) * 0.05;
            meshRef.current.rotation.y = rotation[1] + Math.sin(state.clock.getElapsedTime() * 0.1) * 0.05;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5} floatingRange={[-0.1, 0.1]}>
            <group position={position} rotation={rotation} scale={scale}>
                {type === 'shard' ? (
                    // 6-sided Cylinder for Quartz Crystal look
                    <Cylinder args={[0.3, 0.8, 2, 6]} ref={meshRef}>
                        <MeshTransmissionMaterial {...MATERIAL_PROPS} color={color || "#ffffff"} />
                    </Cylinder>
                ) : (
                    // Octahedron for Gem look
                    <Octahedron args={[1, 0]} ref={meshRef} scale={[0.8, 1.2, 0.8]}>
                        <MeshTransmissionMaterial {...MATERIAL_PROPS} color={color || "#ffffff"} />
                    </Octahedron>
                )}
            </group>
        </Float>
    );
}

function CrystalGroup() {
    return (
        // Moved UP to y=-1.0 to ensure visibility higher up
        <group position={[0, -1.0, 0]} dispose={null}>
            {/* Left: Upward pointing Shard (Like Ref) */}
            <CrystalShard
                type="shard"
                position={[-2.5, 0, 0]}
                rotation={[0, 0, -0.3]} // Tilted right
                scale={[1, 1.5, 1]}
                color="#cffafe" // Cyan Tint
            />

            {/* Center-Left: Gem */}
            <CrystalShard
                type="gem"
                position={[-1.0, -0.8, 1]}
                rotation={[0.5, 0.5, 0]}
                scale={[1, 1, 1]}
                color="#e0e7ff" // White/Blue
            />

            {/* Center-Right: Gem */}
            <CrystalShard
                type="gem"
                position={[1.2, -0.5, 0.5]}
                rotation={[-0.2, 0.2, 0.2]}
                scale={[0.9, 0.9, 0.9]}
                color="#fae8ff" // Pinkish
            />

            {/* Right: Upward pointing Shard (Like Ref) */}
            <CrystalShard
                type="shard"
                position={[3.0, 0.2, -0.5]}
                rotation={[0, 0, 0.3]} // Tilted left
                scale={[0.9, 1.4, 0.9]}
                color="#e0f2fe"
            />
        </group>
    )
}

function StudioEnvironment() {
    return (
        <Environment resolution={512}>
            {/* FULL BRIGHT SURROUND - High Key Lighting */}

            {/* Top Ceiling - Bright White */}
            <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 5, 0]} scale={[10, 10, 1]} color="white" />

            {/* Bottom Floor - Bright White to reflect up */}
            <Lightformer intensity={4} rotation-x={-Math.PI / 2} position={[0, -5, 0]} scale={[10, 10, 1]} color="white" />

            {/* Back Wall - Cyan tint for depth but bright */}
            <Lightformer intensity={4} rotation-y={0} position={[0, 0, -10]} scale={[20, 10, 1]} color="#e0f2fe" />

            {/* Front Wall (Behind Camera) - Essential for front highlights */}
            <Lightformer intensity={2} rotation-y={Math.PI} position={[0, 0, 10]} scale={[20, 10, 1]} color="white" />

            {/* Pink Reflector Left */}
            <Lightformer intensity={5} rotation-y={Math.PI / 2} position={[-5, 0, 0]} scale={[10, 10, 1]} color="#fbcfe8" />

            {/* Cyan Reflector Right */}
            <Lightformer intensity={5} rotation-y={-Math.PI / 2} position={[5, 0, 0]} scale={[10, 10, 1]} color="#a5f3fc" />
        </Environment>
    )
}

export function WaveEffect() {
    return (
        <div className="fixed inset-0 pointer-events-none fade-in-0 duration-1000 z-0">
            <Canvas camera={{ position: [0, 0, 7], fov: 45 }} gl={{ alpha: true, antialias: true, toneMappingExposure: 1.5 }}>
                {/* 
                    CRITICAL FIX: Background is White but less exposed.
                */}
                <color attach="background" args={['#fdfdfe']} />

                {/* 
                    Gradient Plane: To prevent "pure white" refractions. 
                    A subtle plane behind the crystals to tint the light passing through.
                */}
                <mesh position={[0, -2, -2]} scale={[20, 10, 1]}>
                    <planeGeometry />
                    <meshBasicMaterial color="#e0f2fe" transparent opacity={0.5} />
                </mesh>

                <CrystalGroup />
                <StudioEnvironment />

                {/* Reduced intensity to prevent blowout */}
                <ambientLight intensity={1.5} />

                {/* Front Light */}
                <directionalLight position={[0, 0, 10]} intensity={0.8} color="#ffffff" />
            </Canvas>
        </div>
    );
}
