"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { CameraPresetId, LightingMode } from "@/data/mockCourts";

interface StadiumCanvasProps {
  cameraPreset: CameraPresetId;
  lightingMode: LightingMode;
  isDesktop: boolean;
  isInteractive: boolean;
  reducedMotion: boolean;
  frameloop: "always" | "demand";
  onFirstInteract?: () => void;
}

const PITCH_HALF_L = 6.5;
const PITCH_HALF_W = 3.75;

function getPresetPose(
  preset: CameraPresetId,
  isDesktop: boolean
): { position: [number, number, number]; target: [number, number, number] } {
  const offsetX = isDesktop ? -1.4 : 0;

  if (preset === "arco") {
    return {
      position: [11.2, 3.2, 4.8],
      target: [isDesktop ? -0.9 : 0, 0.25, 0],
    };
  }
  if (preset === "cenital") {
    return {
      position: [offsetX, 15.6, 3.4],
      target: [offsetX, 0, 0],
    };
  }
  return {
    position: [
      isDesktop ? 9.2 : 10.6,
      isDesktop ? 7.6 : 8.4,
      isDesktop ? 11.4 : 11.4,
    ],
    target: [offsetX, 0, 0.2],
  };
}

function createTurfTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const stripeCount = 14;
    const stripeW = canvas.width / stripeCount;

    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#0D3B22" : "#134C2C";
      ctx.fillRect(i * stripeW, 0, stripeW + 1, canvas.height);
    }

    // Micro-rugosidad procedural de césped sintético (evita plástico liso)
    for (let i = 0; i < 18000; i++) {
      const x = ((i * 73) % 1024);
      const y = ((i * 139 + Math.floor(i / 1024) * 31) % 512);
      ctx.fillStyle =
        i % 3 === 0 ? "rgba(255, 255, 255, 0.032)" : "rgba(4, 18, 10, 0.09)";
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createBillboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#0E151B";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1E8E49";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = "#22E56B";
    ctx.fillRect(36, 36, 14, 56);

    ctx.fillStyle = "#F3F7FA";
    ctx.font = "800 54px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("LA CANCHA ARENA", 74, 66);

    ctx.fillStyle = "#8298AC";
    ctx.font = "600 28px monospace";
    ctx.fillText("F7 · RÍO TERCERO", 710, 66);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 70, 256, 256, 252);
    grad.addColorStop(0, "rgba(2, 5, 7, 0.85)");
    grad.addColorStop(0.65, "rgba(4, 8, 11, 0.45)");
    grad.addColorStop(1, "rgba(7, 11, 14, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  return new THREE.CanvasTexture(canvas);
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

      <mesh position={[backDir * goalDepth, goalHeight / 2, 0]}>
        <boxGeometry args={[0.02, goalHeight, goalWidth]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.22}
          roughness={0.85}
          wireframe
        />
      </mesh>
      <mesh position={[backDir * (goalDepth / 2), goalHeight, 0]}>
        <boxGeometry args={[goalDepth, 0.02, goalWidth]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.2}
          roughness={0.85}
          wireframe
        />
      </mesh>
      <mesh position={[backDir * (goalDepth / 2), goalHeight / 2, -goalWidth / 2]}>
        <boxGeometry args={[goalDepth, goalHeight, 0.02]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.2}
          roughness={0.85}
          wireframe
        />
      </mesh>
      <mesh position={[backDir * (goalDepth / 2), goalHeight / 2, goalWidth / 2]}>
        <boxGeometry args={[goalDepth, goalHeight, 0.02]} />
        <meshStandardMaterial
          color="#DCE8F2"
          transparent
          opacity={0.2}
          roughness={0.85}
          wireframe
        />
      </mesh>
    </group>
  );
}

function PitchF7Scene({
  cameraPreset,
  lightingMode,
  isDesktop,
  isInteractive,
  reducedMotion,
  onFirstInteract,
}: Omit<StadiumCanvasProps, "frameloop">) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const stadiumGroupRef = useRef<THREE.Group>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const pointRefs = useRef<(THREE.PointLight | null)[]>([]);
  const ledMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const coneMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const coneMeshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const desiredPosRef = useRef(new THREE.Vector3(9.2, 7.6, 11.4));
  const desiredTargetRef = useRef(new THREE.Vector3(-1.4, 0, 0.2));
  const isTransitioningRef = useRef(false);
  const hasFiredInteractRef = useRef(false);
  const elapsedRef = useRef(0);
  const nightBlendRef = useRef(lightingMode === "night" ? 1 : 0);

  // Colores reutilizados en refs (cero allocations en useFrame)
  const nightSkyColor = useMemo(() => new THREE.Color("#9FD4FF"), []);
  const afternoonSkyColor = useMemo(() => new THREE.Color("#FFE0B5"), []);
  const nightGroundColor = useMemo(() => new THREE.Color("#081910"), []);
  const afternoonGroundColor = useMemo(() => new THREE.Color("#1C3B24"), []);
  const nightDirColor = useMemo(() => new THREE.Color("#EBF7FF"), []);
  const afternoonDirColor = useMemo(() => new THREE.Color("#FFD499"), []);

  const turfTexture = useMemo(() => createTurfTexture(), []);
  const billboardTexture = useMemo(() => createBillboardTexture(), []);
  const shadowTexture = useMemo(() => createContactShadowTexture(), []);

  useEffect(() => {
    return () => {
      turfTexture.dispose();
      billboardTexture.dispose();
      shadowTexture.dispose();
    };
  }, [turfTexture, billboardTexture, shadowTexture]);

  useEffect(() => {
    const pose = getPresetPose(cameraPreset, isDesktop);
    desiredPosRef.current.set(...pose.position);
    desiredTargetRef.current.set(...pose.target);
    isTransitioningRef.current = true;
  }, [cameraPreset, isDesktop]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    // Interpolar cámara al preset elegido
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

    // Rotación automática muy suave cuando en móvil está bloqueado para evitar scroll-trap
    if (stadiumGroupRef.current) {
      const targetRotY =
        !isInteractive && !reducedMotion
          ? Math.sin(elapsedRef.current * 0.35) * 0.12
          : 0;
      stadiumGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        stadiumGroupRef.current.rotation.y,
        targetRotY,
        Math.min(1, dt * 3)
      );
    }

    if (ballRef.current) {
      ballRef.current.rotation.y = elapsedRef.current * 0.25;
    }

    // Transición suave Tarde Valle <-> Noche Reflectores Pico
    const targetNight = lightingMode === "night" ? 1 : 0;
    nightBlendRef.current = THREE.MathUtils.lerp(
      nightBlendRef.current,
      targetNight,
      Math.min(1, dt * 4.2)
    );
    const n = nightBlendRef.current;

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(1.65, 1.15, n);
      hemiRef.current.color
        .copy(afternoonSkyColor)
        .lerp(nightSkyColor, n);
      hemiRef.current.groundColor
        .copy(afternoonGroundColor)
        .lerp(nightGroundColor, n);
    }

    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.lerp(2.85, 2.25, n);
      dirRef.current.color
        .copy(afternoonDirColor)
        .lerp(nightDirColor, n);
      dirRef.current.position.set(
        THREE.MathUtils.lerp(14, 9, n),
        THREE.MathUtils.lerp(10.5, 17, n),
        THREE.MathUtils.lerp(13, 11, n)
      );
    }

    pointRefs.current.forEach((light) => {
      if (!light) return;
      light.intensity = THREE.MathUtils.lerp(0.25, 4.8, n);
    });

    ledMatRefs.current.forEach((mat) => {
      if (!mat) return;
      mat.emissiveIntensity = THREE.MathUtils.lerp(0.2, 2.3, n);
    });

    coneMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const op = THREE.MathUtils.lerp(0, 0.085, n);
      mat.opacity = op;
      const mesh = coneMeshRefs.current[idx];
      if (mesh) {
        mesh.visible = op > 0.004;
      }
    });
  });

  const fullL = PITCH_HALF_L * 2;
  const fullW = PITCH_HALF_W * 2;

  const corners: [number, number][] = [
    [-PITCH_HALF_L - 0.85, -PITCH_HALF_W - 0.85],
    [PITCH_HALF_L + 0.85, -PITCH_HALF_W - 0.85],
    [-PITCH_HALF_L - 0.85, PITCH_HALF_W + 0.85],
    [PITCH_HALF_L + 0.85, PITCH_HALF_W + 0.85],
  ];

  const fencePostsX = useMemo(
    () => [-6.8, -4.5, -2.25, 0, 2.25, 4.5, 6.8],
    []
  );

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enabled={isInteractive}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.55}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.35}
        onStart={() => {
          isTransitioningRef.current = false;
          if (!hasFiredInteractRef.current) {
            hasFiredInteractRef.current = true;
            onFirstInteract?.();
          }
        }}
      />

      <group ref={stadiumGroupRef} position={[0, -0.35, 0]}>
        <hemisphereLight
          ref={hemiRef}
          args={["#9FD4FF", "#081910", 1.15]}
        />
        <directionalLight
          ref={dirRef}
          position={[9, 17, 11]}
          intensity={2.25}
          color="#EBF7FF"
          castShadow
          shadow-mapSize={[512, 512]}
        />

        {/* Suelo extendido fundido sin costuras */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.17, 0]} receiveShadow>
          <planeGeometry args={[90, 90]} />
          <meshStandardMaterial color="#070B0E" roughness={0.96} />
        </mesh>

        {/* Sombra de contacto suave debajo de la cancha */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.162, 0]}>
          <planeGeometry args={[fullL + 5.2, fullW + 5.2]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Contrapiso perimetral */}
        <mesh position={[0, -0.09, 0]} receiveShadow>
          <boxGeometry args={[fullL + 1.8, 0.14, fullW + 1.8]} />
          <meshStandardMaterial color="#0C141A" roughness={0.9} metalness={0.08} />
        </mesh>

        {/* Césped sintético FIFA con textura procedural de franjas y rugosidad */}
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <boxGeometry args={[fullL, 0.02, fullW]} />
          <meshStandardMaterial
            map={turfTexture}
            roughness={0.92}
            metalness={0.02}
          />
        </mesh>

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

        {/* Alambrado perimetral muy fino */}
        <group position={[0, 0, 0]}>
          {fencePostsX.map((px) => (
            <group key={px}>
              <mesh position={[px, 0.48, -PITCH_HALF_W - 0.45]}>
                <cylinderGeometry args={[0.02, 0.02, 0.96, 6]} />
                <meshStandardMaterial color="#384B5C" metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[px, 0.48, PITCH_HALF_W + 0.45]}>
                <cylinderGeometry args={[0.02, 0.02, 0.96, 6]} />
                <meshStandardMaterial color="#384B5C" metalness={0.6} roughness={0.4} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.56, -PITCH_HALF_W - 0.45]}>
            <boxGeometry args={[fullL + 0.6, 0.85, 0.015]} />
            <meshStandardMaterial
              color="#7B8E9F"
              transparent
              opacity={0.11}
              wireframe
            />
          </mesh>
          <mesh position={[0, 0.56, PITCH_HALF_W + 0.45]}>
            <boxGeometry args={[fullL + 0.6, 0.85, 0.015]} />
            <meshStandardMaterial
              color="#7B8E9F"
              transparent
              opacity={0.11}
              wireframe
            />
          </mesh>
        </group>

        {/* Cartelera perimetral luminosa discreta */}
        <mesh position={[0, 0.24, -PITCH_HALF_W - 0.34]}>
          <boxGeometry args={[4.4, 0.44, 0.08]} />
          <meshStandardMaterial
            map={billboardTexture}
            emissive="#10B954"
            emissiveIntensity={0.22}
            roughness={0.5}
          />
        </mesh>

        {/* Pelota en el círculo central */}
        <mesh ref={ballRef} position={[0, 0.19, 0]} castShadow>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshStandardMaterial color="#F3F7FA" roughness={0.35} metalness={0.05} />
        </mesh>

        {/* 4 Torres LED con conos de luz volumétricos */}
        {corners.map(([tx, tz], idx) => {
          const yaw = Math.atan2(-tx, -tz);
          return (
            <group key={idx} position={[tx, 0, tz]} rotation={[0, yaw, 0]}>
              <mesh position={[0, 1.9, 0]} castShadow>
                <cylinderGeometry args={[0.055, 0.09, 3.8, 10]} />
                <meshStandardMaterial color="#1E2B37" metalness={0.65} roughness={0.4} />
              </mesh>
              <mesh position={[0, 3.85, 0.08]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[0.84, 0.26, 0.14]} />
                <meshStandardMaterial color="#16212B" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, 3.83, 0.16]} rotation={[0.45, 0, 0]}>
                <planeGeometry args={[0.72, 0.17]} />
                <meshStandardMaterial
                  ref={(el) => {
                    ledMatRefs.current[idx] = el;
                  }}
                  color="#F3F7FA"
                  emissive="#D9F4FF"
                  emissiveIntensity={2.3}
                />
              </mesh>
              <pointLight
                ref={(el) => {
                  pointRefs.current[idx] = el;
                }}
                position={[0, 3.55, 0.85]}
                intensity={4.8}
                distance={14}
                decay={1.7}
                color="#EBF8FF"
              />

              {/* Cono volumétrico translúcido hacia el centro del campo */}
              <mesh
                ref={(el) => {
                  coneMeshRefs.current[idx] = el;
                }}
                position={[0, 2.15, 2.35]}
                rotation={[Math.PI / 3.1, 0, 0]}
              >
                <coneGeometry args={[2.35, 5.2, 24, 1, true]} />
                <meshBasicMaterial
                  ref={(el) => {
                    coneMatRefs.current[idx] = el;
                  }}
                  color="#BCEBFF"
                  transparent
                  opacity={0.085}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
}

export function StadiumCanvas({
  cameraPreset,
  lightingMode,
  isDesktop,
  isInteractive,
  reducedMotion,
  frameloop,
  onFirstInteract,
}: StadiumCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      shadows={{ enabled: true, type: THREE.PCFShadowMap }}
      frameloop={frameloop}
      camera={{
        position: isDesktop ? [9.2, 7.6, 11.4] : [10.6, 8.4, 11.4],
        fov: 35,
        near: 0.1,
        far: 120,
      }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <color attach="background" args={["#070B0E"]} />
      <fog attach="fog" args={["#070B0E", 22, 46]} />
      <PitchF7Scene
        cameraPreset={cameraPreset}
        lightingMode={lightingMode}
        isDesktop={isDesktop}
        isInteractive={isInteractive}
        reducedMotion={reducedMotion}
        onFirstInteract={onFirstInteract}
      />
    </Canvas>
  );
}
