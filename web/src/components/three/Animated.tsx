import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const { damp } = THREE.MathUtils;

/**
 * Smoothly drops a child into place when `on` becomes true
 * and lifts + shrinks it away when it becomes false.
 */
export default function Animated({
  on, target, rotation = [0, 0, 0], delay = 0, children,
}: {
  on: boolean;
  target: [number, number, number];
  rotation?: [number, number, number];
  delay?: number;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const born = useRef(performance.now());

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const visible = on && performance.now() - born.current > delay;
    const ty = visible ? target[1] : target[1] + 3.5;
    g.position.x = damp(g.position.x, target[0], 8, dt);
    g.position.y = damp(g.position.y, ty, visible ? 7 : 5, dt);
    g.position.z = damp(g.position.z, target[2], 8, dt);
    const s = damp(g.scale.x, visible ? 1 : 0.001, visible ? 9 : 7, dt);
    g.scale.setScalar(s);
    g.visible = s > 0.01;
  });

  return (
    <group ref={ref} position={[target[0], target[1] + 4, target[2]]} rotation={rotation} scale={0.001}>
      {children}
    </group>
  );
}
