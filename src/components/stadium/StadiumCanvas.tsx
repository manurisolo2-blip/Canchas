"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { CameraPresetId } from "@/data/mockCourts";

interface StadiumCanvasProps {
  cameraPreset: CameraPresetId;
  isDesktop: boolean;
  frameloop: "always" | "demand";
}

const STRIPE_COUNT = 14;
const PITCH_HALF_L = 6.5;
const PITCH_HALF_W = 3.75;

function getPresetPose(
  preset: CameraPresetId,
  isDesktop: boolean
): { position: [number, number, number]; target: [number, number, number] } {
  const offsetX = isDesktop ? -1.85 : 0;

  if (preset === "arco") {
    return {
      position: [10.8, 3.1, 4.6],
      target: [isDesktop ? -1.1 : 0, 0.25, 0],
    };
  }
  if (preset === "cenital") {
    return {
      position: [offsetX, 15.8, 3.2],
      target: [offsetX, 0, 0],
    };
  }
  return {
    position: [isDesktop ? 8.8 : 10.6, isDesktop ? 7.6 : 8.4, isDesktop ? 11.2 : 11.4],
    target: [offsetX, 0, 0.2],
  };
}

function GoalStructure({ side }: { side: -1 | 1 }) {
  const goalWidth = 2.25;
  const goalHeight = 0.92;
  const goalDepth = 0.62;
  const postRadius = 0.036;
  const xPos = side * (PITCH_HALF_L - 0.08);
  const backDir = side;

  return (
    <group position={[xPos, 0.02, 0]}>
      {/* Postes y travesaño */}
      <mesh position={[0, goalHeight / 2, -goalWidth / 2]} castShadow>
        <cylinderGeometry args={[postRadius, postRadius, goalHeight, 12]} />
        <meshStandardMaterial color="#F3F7FA" roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh position={[0, goalHeight / 2, goalWidth / 2]} castShadow>
        <cylinderGeometry args={[postRadius, postRadius, goalHeight, 12]} />
        <meshStandardMaterial color="#F3F7FA" roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh
        position={[0, goalHeight, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry
          args={[postRadius, postRadius, goalWidth + postRadius * 2, 12]}
        />
        <meshStandardMaterial color="#F3F7FA" roughness={0.35} metalness={0.45} />
      </mesh>

      {/* Estructura trasera */}
      <mesh position={[backDir * goalDepth, goalHeight / 2, -goalWidth / 2]}>
        <cylinderGeometry args={[0.022, 0.022, goalHeight, 8]} />
        <meshStandardMaterial color="#8298AC" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[backDir * goalDepth, goalHeight / 2, goalWidth / 2]}>
        <cylinderGeometry args={[0.022, 0.022, goalHeight, 8]} />
        <meshStandardMaterial color="#8298AC" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh
        position={[backDir * (goalDepth / 2), goalHeight, -goalWidth / 2]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.022, 0.022, goalDepth, 8]} />
        <meshStandardMaterial color="#8298AC" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh
        position={[backDir * (goalDepth / 2), goalHeight, goalWidth / 2]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.022, 0.022, goalDepth, 8]} />
        <meshStandardMaterial color="#8298AC" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* Red sutil */}
      <mesh position={[backDir * goalDepth, goalHeight / 2, 0]}>
        <boxGeometry args={[0.02, goalHeight, goalWidth]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.2}
          roughness={0.85}
          wireframe
        />
      </mesh>
      <mesh position={[backDir * (goalDepth / 2), goalHeight, 0]}>
        <boxGeometry args={[goalDepth, 0.02, goalWidth]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.18}
          roughness={0.85}
          wireframe
        />
      </mesh>
      <mesh position={[backDir * (goalDepth / 2), goalHeight / 2, -goalWidth / 2]}>
        <boxGeometry args={[goalDepth, goalHeight, 0.02]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.18}
          roughness={0.85}
          wireframe
        />
      </mesh>
      <mesh position={[backDir * (goalDepth / 2), goalHeight / 2, goalWidth / 2]}>
        <boxGeometry args={[goalDepth, goalHeight, 0.02]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.18}
          roughness={0.85}
          wireframe
        />
      </mesh>
    </group>
  );
}

function PitchF7Scene({
  cameraPreset,
  isDesktop,
}: {
  cameraPreset: CameraPresetId;
  isDesktop: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const desiredPosRef = useRef(new THREE.Vector3(8.8, 7.6, 11.2));
  const desiredTargetRef = useRef(new THREE.Vector3(-1.85, 0, 0.2));
  const isTransitioningRef = useRef(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const pose = getPresetPose(cameraPreset, isDesktop);
    desiredPosRef.current.set(...pose.position);
    desiredTargetRef.current.set(...pose.target);
    isTransitioningRef.current = true;
  }, [cameraPreset, isDesktop]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    if (isTransitioningRef.current && controlsRef.current) {
      const alpha = Math.min(1, dt * 4.5);
      camera.position.lerp(desiredPosRef.current, alpha);
      controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPosRef.current) < 0.04 &&
        controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.04
      ) {
        isTransitioningRef.current = false;
      }
    }

    if (ballRef.current) {
      ballRef.current.rotation.y = elapsedRef.current * 0.25;
    }
  });

  const stripeIndices = useMemo(
    () => Array.from({ length: STRIPE_COUNT }, (_, i) => i),
    []
  );

  const fullL = PITCH_HALF_L * 2;
  const fullW = PITCH_HALF_W * 2;
  const stripeW = fullL / STRIPE_COUNT;

  const corners: [number, number][] = [
    [-PITCH_HALF_L - 0.85, -PITCH_HALF_W - 0.85],
    [PITCH_HALF_L + 0.85, -PITCH_HALF_W - 0.85],
    [-PITCH_HALF_L - 0.85, PITCH_HALF_W + 0.85],
    [PITCH_HALF_L + 0.85, PITCH_HALF_W + 0.85],
  ];

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.55}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.35}
        onStart={() => {
          isTransitioningRef.current = false;
        }}
      />

      <group position={[0, -0.35, 0]}>
        {/* Iluminación física de estadio nocturno */}
        <hemisphereLight args={["#B8E4FF", "#0A1E13", 1.3]} />
        <directionalLight
          position={[9, 17, 11]}
          intensity={2.4}
          color="#F3F7FA"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-10, 8, -8]} intensity={0.7} color="#38BDF8" />

        {/* Suelo extendido que se funde con el fog del canvas */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]} receiveShadow>
          <planeGeometry args={[90, 90]} />
          <meshStandardMaterial color="#070B0E" roughness={0.95} />
        </mesh>

        {/* Contrapiso perimetral sobrio */}
        <mesh position={[0, -0.09, 0]} receiveShadow>
          <boxGeometry args={[fullL + 1.8, 0.14, fullW + 1.8]} />
          <meshStandardMaterial color="#0C141A" roughness={0.9} metalness={0.08} />
        </mesh>

        {/* Franjas alternadas de césped sintético FIFA */}
        {stripeIndices.map((idx) => {
          const x = -PITCH_HALF_L + stripeW * (idx + 0.5);
          const color = idx % 2 === 0 ? "#0D3B22" : "#134C2C";
          return (
            <mesh key={idx} position={[x, 0.005, 0]} receiveShadow>
              <boxGeometry args={[stripeW + 0.004, 0.02, fullW]} />
              <meshStandardMaterial color={color} roughness={0.9} metalness={0.03} />
            </mesh>
          );
        })}

        {/* Líneas blancas reglamentarias F7 */}
        <group position={[0, 0.022, 0]}>
          <mesh position={[0, 0, -PITCH_HALF_W + 0.08]}>
            <boxGeometry args={[fullL - 0.12, 0.01, 0.075]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, PITCH_HALF_W - 0.08]}>
            <boxGeometry args={[fullL - 0.12, 0.01, 0.075]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>
          <mesh position={[-PITCH_HALF_L + 0.08, 0, 0]}>
            <boxGeometry args={[0.075, 0.01, fullW - 0.12]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>
          <mesh position={[PITCH_HALF_L - 0.08, 0, 0]}>
            <boxGeometry args={[0.075, 0.01, fullW - 0.12]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>

          {/* Línea media y círculo central */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.075, 0.01, fullW - 0.16]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
            <ringGeometry args={[1.05, 1.13, 56]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
            <circleGeometry args={[0.1, 24]} />
            <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
          </mesh>

          {/* Áreas F7 */}
          {([-1, 1] as const).map((side) => {
            const edgeX = side * (PITCH_HALF_L - 0.08);
            const areaD = 1.75;
            const areaW = 3.65;
            const innerX = edgeX - side * areaD;
            return (
              <group key={side}>
                <mesh position={[innerX, 0, 0]}>
                  <boxGeometry args={[0.07, 0.01, areaW]} />
                  <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
                </mesh>
                <mesh position={[edgeX - side * (areaD / 2), 0, -areaW / 2]}>
                  <boxGeometry args={[areaD, 0.01, 0.07]} />
                  <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
                </mesh>
                <mesh position={[edgeX - side * (areaD / 2), 0, areaW / 2]}>
                  <boxGeometry args={[areaD, 0.01, 0.07]} />
                  <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
                </mesh>
                <mesh
                  rotation={[-Math.PI / 2, 0, 0]}
                  position={[edgeX - side * 1.28, 0.003, 0]}
                >
                  <circleGeometry args={[0.08, 16]} />
                  <meshStandardMaterial color="#F3F7FA" roughness={0.45} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Arcos */}
        <GoalStructure side={-1} />
        <GoalStructure side={1} />

        {/* Pelota apoyada sobre el punto central */}
        <mesh ref={ballRef} position={[0, 0.19, 0]} castShadow>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshStandardMaterial color="#F3F7FA" roughness={0.35} metalness={0.05} />
        </mesh>

        {/* 4 Torres LED de acero en las esquinas */}
        {corners.map(([tx, tz], idx) => {
          const yaw = Math.atan2(-tx, -tz);
          return (
            <group key={idx} position={[tx, 0, tz]} rotation={[0, yaw, 0]}>
              <mesh position={[0, 1.9, 0]} castShadow>
                <cylinderGeometry args={[0.055, 0.09, 3.8, 10]} />
                <meshStandardMaterial color="#1E2B37" metalness={0.65} roughness={0.4} />
              </mesh>
              <mesh position={[0, 3.85, 0.08]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[0.8, 0.25, 0.14]} />
                <meshStandardMaterial color="#16212B" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, 3.83, 0.16]} rotation={[0.45, 0, 0]}>
                <planeGeometry args={[0.7, 0.17]} />
                <meshStandardMaterial
                  color="#F3F7FA"
                  emissive="#D9F4FF"
                  emissiveIntensity={2.1}
                />
              </mesh>
              <pointLight
                position={[0, 3.55, 0.85]}
                intensity={4.2}
                distance={14}
                decay={1.7}
                color="#EBF8FF"
              />
            </group>
          );
        })}
      </group>
    </>
  );
}

export function StadiumCanvas({
  cameraPreset,
  isDesktop,
  frameloop,
}: StadiumCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      frameloop={frameloop}
      camera={{
        position: isDesktop ? [8.8, 7.6, 11.2] : [10.6, 8.4, 11.4],
        fov: 35,
        near: 0.1,
        far: 120,
      }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <color attach="background" args={["#070B0E"]} />
      <fog attach="fog" args={["#070B0E", 22, 46]} />
      <PitchF7Scene cameraPreset={cameraPreset} isDesktop={isDesktop} />
    </Canvas>
  );
}
