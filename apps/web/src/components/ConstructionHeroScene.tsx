"use client";

import { Suspense, type MutableRefObject, useMemo, useRef } from "react";
import {
  AdaptiveDpr,
  ContactShadows,
  Edges,
  Environment,
  Float,
  Html,
  Lightformer,
  Line,
  PerspectiveCamera,
  Preload
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type PointerRef = MutableRefObject<{ x: number; y: number }>;
type ProgressRef = MutableRefObject<{ value: number }>;

interface ConstructionHeroSceneProps {
  pointerRef: PointerRef;
  progressRef: ProgressRef;
  reduceMotion: boolean;
}

type BeamSpec = {
  position: [number, number, number];
  scale: [number, number, number];
};

type FacadePanelSpec = {
  position: [number, number, number];
  rotation?: [number, number, number];
  args: [number, number, number];
  delay: number;
};

type GridLine = [[number, number, number], [number, number, number]];

export default function ConstructionHeroScene({ pointerRef, progressRef, reduceMotion }: ConstructionHeroSceneProps) {
  return (
    <Canvas
      className="h-full w-full"
      dpr={[1, 1.5]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false
      }}
      shadows
      performance={{ min: 0.6 }}
    >
      <Suspense fallback={null}>
        <PerspectiveCamera makeDefault position={[4.2, 2.25, 7.6]} fov={42} near={0.1} far={80} />
        <CameraRig pointerRef={pointerRef} progressRef={progressRef} reduceMotion={reduceMotion} />
        <color attach="background" args={["#fffdf8"]} />
        <ambientLight intensity={1.12} />
        <directionalLight
          castShadow
          color="#fff4d6"
          intensity={2.4}
          position={[5.8, 7.5, 5.6]}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-far={24}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        <pointLight color="#d6b45f" intensity={0.86} position={[-4, 2.5, 3.2]} />
        <Environment resolution={64}>
          <Lightformer color="#fff7e6" intensity={2.2} position={[0, 5, -5]} scale={[8, 3, 1]} />
          <Lightformer color="#d6b45f" intensity={1.3} position={[-4, 2, 3]} scale={[3, 4, 1]} />
          <Lightformer color="#ffffff" intensity={1.6} position={[4, 3, 4]} scale={[4, 3, 1]} />
        </Environment>

        <group position={[0.72, -1.06, 0]} rotation={[0, -0.12, 0]}>
          <ConstructionGround reduceMotion={reduceMotion} />
          <InteractiveConstructionModel pointerRef={pointerRef} progressRef={progressRef} reduceMotion={reduceMotion} />
          <ConstructionCrane progressRef={progressRef} reduceMotion={reduceMotion} />
          <ConstructionEquipment reduceMotion={reduceMotion} />
        </group>

        <FloatingDataLabels />
        <ContactShadows
          opacity={0.16}
          scale={8.4}
          blur={2.6}
          far={3.8}
          resolution={256}
          position={[0.7, -1.12, 0]}
          frames={reduceMotion ? 1 : Infinity}
        />
        <AdaptiveDpr pixelated />
        <Preload all />
      </Suspense>
    </Canvas>
  );
}

function CameraRig({
  pointerRef,
  progressRef,
  reduceMotion
}: {
  pointerRef: PointerRef;
  progressRef: ProgressRef;
  reduceMotion: boolean;
}) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const progress = reduceMotion ? 1 : progressRef.current.value;
    const elapsed = clock.getElapsedTime();
    const pointerX = reduceMotion ? 0 : pointerRef.current.x;
    const pointerY = reduceMotion ? 0 : pointerRef.current.y;

    target.set(
      4.2 - progress * 1.05 + pointerX * 0.46,
      2.25 + progress * 0.58 - pointerY * 0.2 + Math.sin(elapsed * 0.32) * 0.06,
      7.6 - progress * 1.15
    );
    camera.position.lerp(target, 0.055);
    lookAt.set(0.2 + pointerX * 0.16, 0.9 + progress * 0.42 - pointerY * 0.08, 0);
    camera.lookAt(lookAt);
  });

  return null;
}

function ConstructionGround({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const gridLines = useMemo<GridLine[]>(() => {
    const lines: GridLine[] = [];

    for (let x = -4; x <= 4; x += 0.5) {
      lines.push([
        [x, 0, -2.8],
        [x, 0, 2.8]
      ]);
    }

    for (let z = -2.8; z <= 2.8; z += 0.5) {
      lines.push([
        [-4, 0, z],
        [4, 0, z]
      ]);
    }

    return lines;
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current || reduceMotion) return;
    groupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.16) * 0.03;
  });

  return (
    <group ref={groupRef} position={[0, -0.03, 0]}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[8.4, 5.8]} />
        <meshStandardMaterial color="#f3efe6" roughness={0.88} metalness={0.05} transparent opacity={0.82} />
      </mesh>
      {gridLines.map((line, index) => (
        <Line
          key={`${line[0][0]}-${line[0][2]}-${index}`}
          points={line}
          color={index % 3 === 0 ? "#c6a45b" : "#d8ccb3"}
          transparent
          opacity={index % 3 === 0 ? 0.28 : 0.16}
          lineWidth={0.7}
        />
      ))}
    </group>
  );
}

function InteractiveConstructionModel({
  pointerRef,
  progressRef,
  reduceMotion
}: {
  pointerRef: PointerRef;
  progressRef: ProgressRef;
  reduceMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const floorRefs = useRef<THREE.Mesh[]>([]);
  const beamRefs = useRef<THREE.Mesh[]>([]);
  const columnRefs = useRef<THREE.Mesh[]>([]);
  const facadeRefs = useRef<THREE.Mesh[]>([]);
  const wireRef = useRef<THREE.Group>(null);

  const floors = useMemo(() => Array.from({ length: 14 }, (_, index) => index), []);
  const columnPositions = useMemo<[number, number][]>(() => [[-1.05, -0.62], [1.05, -0.62], [-1.05, 0.62], [1.05, 0.62], [0, -0.64], [0, 0.64]], []);
  const beamSpecs = useMemo<BeamSpec[]>(() => {
    const specs: BeamSpec[] = [];

    floors.forEach((floor) => {
      const y = floor * 0.29 + 0.03;
      specs.push(
        { position: [0, y, -0.72], scale: [2.35, 0.035, 0.04] },
        { position: [0, y, 0.72], scale: [2.35, 0.035, 0.04] },
        { position: [-1.18, y, 0], scale: [0.04, 0.035, 1.45] },
        { position: [1.18, y, 0], scale: [0.04, 0.035, 1.45] }
      );
    });

    return specs;
  }, [floors]);

  const facadePanels = useMemo<FacadePanelSpec[]>(() => {
    const panels: FacadePanelSpec[] = [];

    floors.slice(0, 9).forEach((floor) => {
      const y = floor * 0.29 + 0.16;
      [-0.76, -0.38, 0, 0.38, 0.76].forEach((x, panelIndex) => {
        panels.push({
          position: [x, y, -0.755],
          args: [0.28, 0.19, 0.018],
          delay: floor * 0.018 + panelIndex * 0.006
        });
      });
      [-0.42, 0, 0.42].forEach((z, panelIndex) => {
        panels.push({
          position: [-1.205, y, z],
          rotation: [0, Math.PI / 2, 0],
          args: [0.25, 0.19, 0.018],
          delay: floor * 0.018 + panelIndex * 0.006
        });
      });
    });

    return panels;
  }, [floors]);

  const wireLines = useMemo<GridLine[]>(
    () => [
      [
        [-1.34, 0, -0.88],
        [-1.34, 4.1, -0.88]
      ],
      [
        [1.34, 0, -0.88],
        [1.34, 4.1, -0.88]
      ],
      [
        [-1.34, 0, 0.88],
        [-1.34, 4.1, 0.88]
      ],
      [
        [1.34, 0, 0.88],
        [1.34, 4.1, 0.88]
      ],
      [
        [-1.34, 4.1, -0.88],
        [1.34, 4.1, -0.88]
      ],
      [
        [-1.34, 4.1, 0.88],
        [1.34, 4.1, 0.88]
      ],
      [
        [-1.34, 0, -0.88],
        [1.34, 4.1, -0.88]
      ],
      [
        [1.34, 0, 0.88],
        [-1.34, 4.1, 0.88]
      ]
    ],
    []
  );

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const progress = reduceMotion ? 1 : progressRef.current.value;
    const pointerX = reduceMotion ? 0 : pointerRef.current.x;
    const pointerY = reduceMotion ? 0 : pointerRef.current.y;
    const structure = THREE.MathUtils.smoothstep(progress, 0.06, 0.74);
    const facade = THREE.MathUtils.smoothstep(progress, 0.46, 1);

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, -0.32 + pointerX * 0.12, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, pointerY * 0.045, 0.05);
      groupRef.current.position.y = reduceMotion ? 0 : Math.sin(elapsed * 0.38) * 0.055;
    }

    floorRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const reveal = THREE.MathUtils.smoothstep(progress, 0.04 + index * 0.035, 0.28 + index * 0.045);
      const material = mesh.material as THREE.MeshStandardMaterial;

      mesh.scale.set(0.45 + reveal * 0.55, 0.55 + reveal * 0.45, 0.45 + reveal * 0.55);
      mesh.position.y = index * 0.29;
      material.opacity = 0.18 + reveal * 0.72;
      material.color.set(index > 9 ? "#c6a45b" : index % 2 === 0 ? "#f1eadb" : "#ded2b8");
      material.emissiveIntensity = index > 10 ? 0.04 + structure * 0.04 : 0.01;
    });

    beamRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const floor = Math.floor(index / 4);
      const reveal = THREE.MathUtils.smoothstep(progress, 0.08 + floor * 0.034, 0.42 + floor * 0.044);
      const material = mesh.material as THREE.MeshStandardMaterial;
      mesh.scale.x = beamSpecs[index].scale[0] * Math.max(0.001, reveal);
      mesh.scale.y = beamSpecs[index].scale[1];
      mesh.scale.z = beamSpecs[index].scale[2] * Math.max(0.001, reveal);
      material.opacity = 0.1 + reveal * 0.78;
    });

    columnRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const reveal = THREE.MathUtils.smoothstep(progress, 0.1 + index * 0.018, 0.66);
      const material = mesh.material as THREE.MeshStandardMaterial;
      mesh.scale.y = Math.max(0.001, reveal);
      mesh.position.y = (3.95 * reveal) / 2 - 0.05;
      material.opacity = 0.14 + reveal * 0.78;
    });

    facadeRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const panel = facadePanels[index];
      const reveal = THREE.MathUtils.smoothstep(facade, panel.delay, Math.min(panel.delay + 0.36, 1));
      const material = mesh.material as THREE.MeshStandardMaterial;
      mesh.scale.set(0.45 + reveal * 0.55, 0.45 + reveal * 0.55, 1);
      material.opacity = 0.04 + reveal * 0.45;
    });

    if (wireRef.current) {
      wireRef.current.rotation.y = reduceMotion ? 0.04 : Math.sin(elapsed * 0.24) * 0.055;
      wireRef.current.children.forEach((child) => {
        if (!("material" in child)) return;
        const material = (child as THREE.Line).material as THREE.LineBasicMaterial;
        material.opacity = 0.16 + (1 - facade) * 0.34 + Math.sin(elapsed * 0.9) * 0.025;
      });
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group>
        {floors.map((floor) => (
          <mesh
            key={`floor-${floor}`}
            ref={(node) => {
              if (node) floorRefs.current[floor] = node;
            }}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[2.28, 0.07, 1.42]} />
            <meshStandardMaterial
              color="#efe7d6"
              emissive="#241a0a"
              emissiveIntensity={0.01}
              metalness={0.18}
              roughness={0.62}
              transparent
              opacity={0.2}
            />
            <Edges color="#c6a45b" threshold={18} transparent opacity={0.22} />
          </mesh>
        ))}

        {beamSpecs.map((beam, index) => (
          <mesh
            key={`beam-${beam.position.join("-")}-${index}`}
            ref={(node) => {
              if (node) beamRefs.current[index] = node;
            }}
            castShadow
            position={beam.position}
            scale={beam.scale}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#312a22" metalness={0.28} roughness={0.48} transparent opacity={0.2} />
          </mesh>
        ))}

        {columnPositions.map(([x, z], index) => (
          <mesh
            key={`column-${x}-${z}`}
            ref={(node) => {
              if (node) columnRefs.current[index] = node;
            }}
            castShadow
            position={[x, 1.9, z]}
          >
            <boxGeometry args={[0.065, 3.95, 0.065]} />
            <meshStandardMaterial color="#27231f" metalness={0.35} roughness={0.42} transparent opacity={0.25} />
          </mesh>
        ))}

        {facadePanels.map((panel, index) => (
          <mesh
            key={`facade-${panel.position.join("-")}-${index}`}
            ref={(node) => {
              if (node) facadeRefs.current[index] = node;
            }}
            position={panel.position}
            rotation={panel.rotation}
          >
            <boxGeometry args={panel.args} />
            <meshStandardMaterial color="#fff7e8" metalness={0.34} roughness={0.25} transparent opacity={0.08} />
          </mesh>
        ))}

        <mesh castShadow position={[0, 1.82, 0.05]}>
          <boxGeometry args={[0.38, 3.68, 0.42]} />
          <meshStandardMaterial color="#191817" metalness={0.22} roughness={0.58} transparent opacity={0.8} />
          <Edges color="#d6b45f" transparent opacity={0.2} />
        </mesh>
      </group>

      <group ref={wireRef} position={[0, -0.04, 0]}>
        {wireLines.map((line, index) => (
          <Line key={`wire-${index}`} points={line} color="#b88a2b" transparent opacity={0.3} lineWidth={1} />
        ))}
      </group>
    </group>
  );
}

function ConstructionCrane({
  progressRef,
  reduceMotion
}: {
  progressRef: ProgressRef;
  reduceMotion: boolean;
}) {
  const craneRef = useRef<THREE.Group>(null);
  const trolleyRef = useRef<THREE.Group>(null);
  const mastLines = useMemo<GridLine[]>(
    () => [
      [
        [0, 0, 0],
        [0.22, 0.48, 0]
      ],
      [
        [0.22, 0.48, 0],
        [0, 0.96, 0]
      ],
      [
        [0, 0.96, 0],
        [0.22, 1.44, 0]
      ],
      [
        [0.22, 1.44, 0],
        [0, 1.92, 0]
      ],
      [
        [0, 1.92, 0],
        [0.22, 2.4, 0]
      ],
      [
        [0.22, 2.4, 0],
        [0, 2.88, 0]
      ]
    ],
    []
  );

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const progress = reduceMotion ? 1 : progressRef.current.value;
    if (craneRef.current) {
      craneRef.current.rotation.y = -0.35 + progress * 0.2 + (reduceMotion ? 0 : Math.sin(elapsed * 0.22) * 0.12);
    }
    if (trolleyRef.current && !reduceMotion) {
      trolleyRef.current.position.x = 0.45 + Math.sin(elapsed * 0.52) * 0.62;
    }
  });

  return (
    <group ref={craneRef} position={[-1.75, 0, 0.86]} rotation={[0, -0.35, 0]}>
      <mesh castShadow position={[0, 1.46, 0]}>
        <boxGeometry args={[0.12, 2.92, 0.12]} />
        <meshStandardMaterial color="#1f1c19" metalness={0.42} roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0, 2.92, 0]}>
        <boxGeometry args={[0.32, 0.12, 0.32]} />
        <meshStandardMaterial color="#c6a45b" metalness={0.5} roughness={0.32} />
      </mesh>
      <mesh castShadow position={[1.26, 2.92, 0]}>
        <boxGeometry args={[2.62, 0.065, 0.08]} />
        <meshStandardMaterial color="#2b261e" metalness={0.36} roughness={0.42} />
      </mesh>
      <mesh castShadow position={[-0.58, 2.92, 0]}>
        <boxGeometry args={[1.05, 0.06, 0.08]} />
        <meshStandardMaterial color="#2b261e" metalness={0.36} roughness={0.42} />
      </mesh>
      <mesh castShadow position={[-1.05, 2.82, 0]}>
        <boxGeometry args={[0.32, 0.22, 0.26]} />
        <meshStandardMaterial color="#111111" metalness={0.28} roughness={0.42} />
      </mesh>
      {mastLines.map((line, index) => (
        <Line key={`mast-${index}`} points={line} color="#c6a45b" transparent opacity={0.55} lineWidth={0.9} />
      ))}
      <Line
        points={[
          [0, 3.05, 0],
          [2.55, 2.92, 0]
        ]}
        color="#c6a45b"
        transparent
        opacity={0.52}
        lineWidth={0.9}
      />
      <Line
        points={[
          [0, 3.05, 0],
          [-1.05, 2.92, 0]
        ]}
        color="#c6a45b"
        transparent
        opacity={0.52}
        lineWidth={0.9}
      />
      <group ref={trolleyRef} position={[0.58, 2.88, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.18, 0.12, 0.16]} />
          <meshStandardMaterial color="#c6a45b" metalness={0.48} roughness={0.34} />
        </mesh>
        <Line
          points={[
            [0, -0.05, 0],
            [0, -0.68, 0]
          ]}
          color="#1c1a18"
          transparent
          opacity={0.65}
          lineWidth={0.8}
        />
        <mesh castShadow position={[0, -0.78, 0]}>
          <boxGeometry args={[0.12, 0.12, 0.12]} />
          <meshStandardMaterial color="#111111" metalness={0.48} roughness={0.36} />
        </mesh>
      </group>
    </group>
  );
}

function ConstructionEquipment({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <group position={[-0.18, 0.02, -1.42]}>
      <Float speed={reduceMotion ? 0 : 1.2} rotationIntensity={reduceMotion ? 0 : 0.08} floatIntensity={reduceMotion ? 0 : 0.05}>
        <group position={[-1.65, 0.06, 0.16]} rotation={[0, 0.28, 0]}>
          <mesh castShadow position={[0, 0.09, 0]}>
            <boxGeometry args={[0.62, 0.18, 0.32]} />
            <meshStandardMaterial color="#d6b45f" metalness={0.3} roughness={0.46} />
          </mesh>
          <mesh castShadow position={[0.12, 0.25, -0.04]}>
            <boxGeometry args={[0.28, 0.22, 0.24]} />
            <meshStandardMaterial color="#171717" metalness={0.2} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0.48, 0.28, 0.03]} rotation={[0, 0, -0.58]}>
            <boxGeometry args={[0.58, 0.055, 0.07]} />
            <meshStandardMaterial color="#c6a45b" metalness={0.38} roughness={0.42} />
          </mesh>
          {[-0.2, 0.18].map((x) => (
            <mesh key={`excavator-track-${x}`} castShadow position={[x, -0.04, 0]}>
              <boxGeometry args={[0.24, 0.08, 0.38]} />
              <meshStandardMaterial color="#111111" metalness={0.2} roughness={0.55} />
            </mesh>
          ))}
        </group>
      </Float>

      <group position={[1.88, 0.06, 0.18]} rotation={[0, -0.3, 0]}>
        <mesh castShadow position={[0, 0.1, 0]}>
          <boxGeometry args={[0.72, 0.2, 0.34]} />
          <meshStandardMaterial color="#27221c" metalness={0.28} roughness={0.48} />
        </mesh>
        <mesh castShadow position={[-0.35, 0.26, 0]}>
          <boxGeometry args={[0.26, 0.22, 0.3]} />
          <meshStandardMaterial color="#f1ddaa" metalness={0.28} roughness={0.42} />
        </mesh>
        {[-0.28, 0.28].map((x) =>
          [-0.18, 0.18].map((z) => (
            <mesh key={`truck-wheel-${x}-${z}`} castShadow position={[x, -0.03, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.055, 18]} />
              <meshStandardMaterial color="#101010" roughness={0.56} />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
}

function FloatingDataLabels() {
  const labels = [
    { position: [-2.12, 2.2, 0.25] as [number, number, number], label: "Load Path", value: "Resolved" },
    { position: [1.92, 1.55, 0.36] as [number, number, number], label: "Crane Radius", value: "72m" },
    { position: [0.35, 3.1, -0.4] as [number, number, number], label: "Build Sequence", value: "Active" }
  ];

  return (
    <>
      {labels.map((item) => (
        <Html
          key={item.label}
          transform
          distanceFactor={7.2}
          position={item.position}
          className="pointer-events-none hidden select-none sm:block"
        >
          <div className="w-36 rounded-[6px] border border-[#d6b45f]/36 bg-white/64 px-3 py-2 shadow-[0_18px_46px_rgba(24,19,13,0.12)] backdrop-blur-xl">
            <div className="text-[8px] font-semibold uppercase leading-none tracking-[0.18em] text-[#746a5d]">{item.label}</div>
            <div className="mt-2 text-[11px] font-semibold uppercase leading-none tracking-[0.12em] text-[#9a7428]">{item.value}</div>
          </div>
        </Html>
      ))}
    </>
  );
}
