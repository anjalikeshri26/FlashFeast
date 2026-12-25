import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { INGREDIENTS } from "../../data/ingredients";
import { LAYER_H, LayerMesh } from "./IngredientMesh";

const LAYERS = ["bun_bottom", "tandoori_mayo", "veg_patty", "cheese", "lettuce", "tomato", "onion", "bun_top"];
const { damp } = THREE.MathUtils;

/** The hero burger "explodes" into its layers as you scroll */
function ExplodingBurger({ progress }: { progress: MotionValue<number> }) {
  const group = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const { starts, total } = useMemo(() => {
    let y = 0;
    const starts = LAYERS.map((id) => {
      const s = y;
      y += LAYER_H[INGREDIENTS[id].shape];
      return s;
    });
    return { starts, total: y };
  }, []);

  useFrame((state, dt) => {
    const p = Math.min(1, Math.max(0, progress.get()));
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = t * 0.35 + p * Math.PI * 1.2;
      group.current.rotation.x = damp(group.current.rotation.x, 0.15 + p * 0.35, 4, dt);
    }
    refs.current.forEach((g, i) => {
      if (!g) return;
      const spread = (i - (LAYERS.length - 1) / 2) * p * 0.7;
      g.position.y = damp(g.position.y, starts[i] - total / 2 + spread, 6, dt);
      g.rotation.z = Math.sin(t * 1.3 + i) * 0.08 * p;
      g.rotation.x = Math.cos(t * 1.1 + i) * 0.06 * p;
    });
  });

  return (
    <group ref={group} scale={1.05}>
      {LAYERS.map((id, i) => (
        <group key={id} ref={(el) => { refs.current[i] = el; }} position={[0, starts[i] - total / 2 + 6, 0]}>
          <LayerMesh ingredient={INGREDIENTS[id]} />
        </group>
      ))}
    </group>
  );
}

function FloatingBits() {
  const bits = useMemo(
    () => [
      { pos: [-3.2, 1.6, -1], color: "#e53935", kind: "sphere", s: 0.35 },
      { pos: [3.1, 1.9, -1.5], color: "#3aa845", kind: "ring", s: 0.5 },
      { pos: [-2.7, -1.4, 0.5], color: "#f5b82e", kind: "box", s: 0.45 },
      { pos: [2.8, -1.2, 0.4], color: "#c77dba", kind: "ring", s: 0.4 },
      { pos: [0.4, 2.7, -2.5], color: "#ffb300", kind: "sphere", s: 0.25 },
      { pos: [-0.8, -2.4, -1.5], color: "#5fae3e", kind: "box", s: 0.3 },
    ] as const,
    []
  );
  return (
    <>
      {bits.map((b, i) => (
        <Float key={i} speed={1.5 + i * 0.2} rotationIntensity={2} floatIntensity={2}>
          <mesh position={b.pos as unknown as [number, number, number]} scale={b.s} castShadow>
            {b.kind === "sphere" && <sphereGeometry args={[1, 32, 16]} />}
            {b.kind === "ring" && <torusGeometry args={[1, 0.3, 16, 40]} />}
            {b.kind === "box" && <boxGeometry args={[1.6, 0.15, 1.6]} />}
            <meshStandardMaterial color={b.color} roughness={0.35} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function HeroScene({ progress }: { progress: MotionValue<number> }) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.8, 8], fov: 36 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} castShadow />
      <pointLight position={[-5, 0, 2]} intensity={30} color="#ff5a1f" />
      <pointLight position={[5, -2, 3]} intensity={20} color="#ffb703" />
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.6}>
        <ExplodingBurger progress={progress} />
      </Float>
      <FloatingBits />
      <ContactShadows position={[0, -2.6, 0]} opacity={0.45} scale={10} blur={3} far={5} />
    </Canvas>
  );
}
