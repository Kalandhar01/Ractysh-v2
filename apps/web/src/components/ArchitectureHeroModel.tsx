"use client";

import { useMemo, useRef } from "react";
import {
  AdaptiveDpr,
  ContactShadows,
  Edges,
  Environment,
  Float,
  Line,
  PerspectiveCamera,
  Preload
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface ArchitectureHeroModelProps {
  reduceMotion?: boolean | null;
}

export default function ArchitectureHeroModel({ reduceMotion }: ArchitectureHeroModelProps) {
  return (
    <div data-architecture-hero-model className="absolute inset-0">
      <Canvas
        className="h-full w-full"
        dpr={[1, 1.6]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
        shadows
        performance={{ min: 0.7 }}
      >
        <PerspectiveCamera makeDefault position={[4.2, 2.65, 6.8]} fov={38} near={0.1} far={60} />
        <CameraRig reduceMotion={reduceMotion} />
        <ambientLight intensity={1.35} />
        <directionalLight
          castShadow
          color="#fff1cb"
          intensity={3.2}
          position={[4.8, 6.2, 4.4]}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-far={20}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
        />
        <pointLight color="#c6a46c" intensity={1.25} position={[-3.2, 2.4, 2.8]} />
        <pointLight color="#ffffff" intensity={0.65} position={[2.4, 2.6, -2.6]} />
        <Environment preset="studio" resolution={64} />
        <LuxuryVilla reduceMotion={reduceMotion} />
        <GoldParticles reduceMotion={reduceMotion} />
        <ContactShadows
          opacity={0.2}
          scale={7}
          blur={2.8}
          far={3.2}
          resolution={256}
          position={[0, -1.04, 0]}
          frames={reduceMotion ? 1 : Infinity}
        />
        <AdaptiveDpr pixelated />
        <Preload all />
      </Canvas>
    </div>
  );
}

function CameraRig({ reduceMotion }: ArchitectureHeroModelProps) {
  const { camera } = useThree();
  const targetPosition = useMemo(() => new THREE.Vector3(4.2, 2.65, 6.8), []);
  const lookAt = useMemo(() => new THREE.Vector3(0, 0.22, 0), []);

  useFrame(({ pointer }) => {
    targetPosition.set(4.2 + (reduceMotion ? 0 : pointer.x * 0.22), 2.65 + (reduceMotion ? 0 : pointer.y * 0.08), 6.8);
    camera.position.lerp(targetPosition, reduceMotion ? 1 : 0.055);
    camera.lookAt(lookAt);
  });

  return null;
}

function LuxuryVilla({ reduceMotion }: ArchitectureHeroModelProps) {
  const modelRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);

  useFrame(({ clock, pointer }) => {
    const elapsed = clock.getElapsedTime();

    if (modelRef.current) {
      const targetRotationY = reduceMotion ? -0.36 : -0.36 + elapsed * 0.075 + pointer.x * 0.12;
      const targetRotationX = reduceMotion ? 0.02 : 0.02 - pointer.y * 0.035;
      modelRef.current.rotation.y = THREE.MathUtils.lerp(modelRef.current.rotation.y, targetRotationY, 0.045);
      modelRef.current.rotation.x = THREE.MathUtils.lerp(modelRef.current.rotation.x, targetRotationX, 0.035);
      modelRef.current.position.y = reduceMotion ? -0.02 : -0.02 + Math.sin(elapsed * 0.72) * 0.055;
    }

    if (ringsRef.current && !reduceMotion) {
      ringsRef.current.rotation.z = elapsed * 0.035;
      ringsRef.current.rotation.x = Math.PI / 2 + Math.sin(elapsed * 0.22) * 0.035;
    }
  });

  return (
    <Float speed={reduceMotion ? 0 : 1.1} rotationIntensity={reduceMotion ? 0 : 0.08} floatIntensity={reduceMotion ? 0 : 0.16}>
      <group ref={modelRef} position={[0, -0.02, 0]} rotation={[0.02, -0.36, 0]}>
        <group ref={ringsRef} position={[0, 0.72, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
          {[1.72, 2.08, 2.44].map((radius, index) => (
            <mesh key={radius}>
              <torusGeometry args={[radius, 0.0045, 8, 144]} />
              <meshBasicMaterial
                color={index === 1 ? "#c6a46c" : "#ead8ae"}
                transparent
                opacity={index === 1 ? 0.35 : 0.18}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>

        <mesh receiveShadow position={[0, -0.92, 0]} rotation={[0, 0.15, 0]}>
          <cylinderGeometry args={[2.46, 2.82, 0.18, 96]} />
          <meshStandardMaterial color="#f6f0e4" roughness={0.72} metalness={0.08} />
        </mesh>

        <mesh receiveShadow position={[0.08, -0.8, 0.02]} rotation={[-Math.PI / 2, 0, 0.15]}>
          <circleGeometry args={[2.36, 96]} />
          <meshBasicMaterial color="#fffaf0" transparent opacity={0.56} />
        </mesh>

        <mesh position={[0.24, -0.68, 0.84]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[1.72, 0.045, 0.54]} />
          <meshPhysicalMaterial color="#dfe9ee" roughness={0.12} metalness={0.04} transparent opacity={0.54} />
        </mesh>

        <BuildingMass />
        <GoldFramework />
      </group>
    </Float>
  );
}

function BuildingMass() {
  return (
    <group position={[0, -0.42, 0]}>
      <mesh castShadow receiveShadow position={[-0.42, 0.34, -0.08]}>
        <boxGeometry args={[2.42, 0.58, 1.18]} />
        <meshStandardMaterial color="#f7f3ea" roughness={0.48} metalness={0.05} />
        <Edges color="#d8bd79" threshold={18} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.18, 0.78, -0.08]}>
        <boxGeometry args={[2.95, 0.16, 1.42]} />
        <meshStandardMaterial color="#f8f3e8" roughness={0.44} metalness={0.06} />
        <Edges color="#c6a46c" threshold={16} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.48, 1.2, -0.23]}>
        <boxGeometry args={[1.64, 0.66, 0.94]} />
        <meshStandardMaterial color="#f9f6ef" roughness={0.42} metalness={0.05} />
        <Edges color="#e3ca8c" threshold={18} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.5, 1.62, -0.23]}>
        <boxGeometry args={[2.02, 0.13, 1.1]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.46} metalness={0.08} />
        <Edges color="#c6a46c" threshold={16} />
      </mesh>
      <mesh castShadow receiveShadow position={[-1.18, 0.92, 0.02]}>
        <boxGeometry args={[0.42, 1.02, 1.1]} />
        <meshStandardMaterial color="#f2eadc" roughness={0.5} metalness={0.04} />
        <Edges color="#dcc280" threshold={18} />
      </mesh>

      <mesh castShadow receiveShadow position={[0.26, 0.39, 0.53]}>
        <boxGeometry args={[1.92, 0.62, 0.045]} />
        <meshPhysicalMaterial color="#dcecf4" transparent opacity={0.58} roughness={0.04} metalness={0.12} />
        <Edges color="#c6a46c" threshold={10} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.77, 1.18, 0.26]}>
        <boxGeometry args={[1.24, 0.56, 0.04]} />
        <meshPhysicalMaterial color="#d9edf7" transparent opacity={0.52} roughness={0.03} metalness={0.12} />
        <Edges color="#d8bd79" threshold={10} />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.48, 0.38, -0.7]}>
        <boxGeometry args={[1.1, 0.46, 0.04]} />
        <meshPhysicalMaterial color="#dcecf4" transparent opacity={0.48} roughness={0.04} metalness={0.12} />
        <Edges color="#d8bd79" threshold={10} />
      </mesh>

      {[[-0.82, 0.05, 0.52], [-0.1, 0.05, 0.52], [0.62, 0.05, 0.52], [1.22, 0.05, 0.5]].map((position) => (
        <mesh key={position.join("-")} castShadow position={position as [number, number, number]}>
          <cylinderGeometry args={[0.018, 0.018, 0.72, 18]} />
          <meshStandardMaterial color="#c6a46c" roughness={0.24} metalness={0.68} />
        </mesh>
      ))}

      <mesh position={[1.28, 0.52, -0.25]} rotation={[0, 0, -0.42]}>
        <boxGeometry args={[0.05, 0.92, 0.82]} />
        <meshStandardMaterial color="#efe3c8" roughness={0.42} metalness={0.08} />
      </mesh>
    </group>
  );
}

function GoldFramework() {
  const lineColor = "#c6a46c";

  return (
    <group position={[0, -0.42, 0]}>
      <Line points={[[-1.63, 0.74, 0.63], [1.66, 0.74, 0.63]]} color={lineColor} transparent opacity={0.7} lineWidth={1.1} />
      <Line points={[[-1.12, 1.7, 0.34], [1.42, 1.7, 0.34]]} color={lineColor} transparent opacity={0.58} lineWidth={1.05} />
      <Line points={[[-1.58, 0.06, 0.63], [-1.58, 0.74, 0.63]]} color={lineColor} transparent opacity={0.48} lineWidth={0.9} />
      <Line points={[[1.6, 0.06, 0.63], [1.6, 0.74, 0.63]]} color={lineColor} transparent opacity={0.48} lineWidth={0.9} />
      <Line points={[[-1.48, -0.5, 1.1], [1.6, -0.5, 1.1], [1.96, -0.5, -0.2]]} color={lineColor} transparent opacity={0.42} lineWidth={1} />
      <Line points={[[-2.05, -0.82, -0.78], [-1.36, -0.82, -1.2], [-0.18, -0.82, -1.1], [0.92, -0.82, -1.46]]} color="#8b1118" transparent opacity={0.22} lineWidth={0.8} />
    </group>
  );
}

function GoldParticles({ reduceMotion }: ArchitectureHeroModelProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values: number[] = [];

    for (let index = 0; index < 92; index += 1) {
      const angle = index * 2.399963;
      const radius = 1.58 + (index % 9) * 0.105;
      const height = -0.72 + ((index * 37) % 100) * 0.026;
      values.push(Math.cos(angle) * radius, height, Math.sin(angle) * radius * 0.74);
    }

    return new Float32Array(values);
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current || reduceMotion) return;
    const elapsed = clock.getElapsedTime();
    pointsRef.current.rotation.y = elapsed * 0.035;
    pointsRef.current.position.y = Math.sin(elapsed * 0.48) * 0.04;
  });

  return (
    <points ref={pointsRef} position={[0, 0.08, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#c6a46c" size={0.022} transparent opacity={0.68} sizeAttenuation depthWrite={false} />
    </points>
  );
}
