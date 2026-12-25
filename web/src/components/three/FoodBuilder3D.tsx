import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Dish, Shape } from "../../types";
import { INGREDIENTS } from "../../data/ingredients";
import Animated from "./Animated";
import { LAYER_H, LayerMesh, PieceMesh } from "./IngredientMesh";

/** Order in which ingredients appear: extras for burgers go under the top bun */
export function buildOrder(dish: Dish) {
  const base = dish.base.map((b) => b.id);
  const extras = dish.extras.filter((e) => !base.includes(e));
  if (dish.build === "stack" && INGREDIENTS[base[base.length - 1]]?.shape === "bunTop") {
    return [...base.slice(0, -1), ...extras, base[base.length - 1]];
  }
  return [...base, ...extras];
}

/* ───────────── Burger / sandwich: everything is a stacked layer ───────────── */
function StackBuild({ ids, active }: { ids: string[]; active: Set<string> }) {
  let y = 0;
  const layers = ids.map((id) => {
    const ing = INGREDIENTS[id];
    const on = active.has(id);
    const at = y;
    if (on) y += LAYER_H[ing.shape];
    return { id, ing, at, on };
  });
  const shift = -y / 2;
  return (
    <group position={[0, 0.9, 0]}>
      {layers.map((l, i) => (
        <Animated key={l.id} on={l.on} target={[0, l.at + shift, 0]} delay={i * 110}>
          <LayerMesh ingredient={l.ing} />
        </Animated>
      ))}
    </group>
  );
}

/* ───────────── Bowls, plates & pizzas: layers + scattered toppings ───────────── */
const DISC: Shape[] = ["base", "sauce", "wrap", "cheese", "patty"];
const BULK: Shape[] = ["grain", "noodle"];

function seeded(n: number) {
  const x = Math.sin(n * 999.91) * 43758.5453;
  return x - Math.floor(x);
}

function Bowl() {
  const geo = useMemo(() => {
    const pts = [
      [0, 0], [0.95, 0], [1.45, 0.25], [1.8, 0.75], [1.95, 1.15],
      [1.88, 1.17], [1.72, 0.8], [1.38, 0.33], [0.9, 0.08], [0, 0.08],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 72);
  }, []);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color="#f4efe6" roughness={0.25} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Plate() {
  return (
    <group>
      <mesh receiveShadow castShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[2.2, 1.9, 0.1, 72]} />
        <meshStandardMaterial color="#f7f3ec" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.102, 0]}>
        <ringGeometry args={[1.85, 2.0, 72]} />
        <meshStandardMaterial color="#d6a24a" roughness={0.3} metalness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Board() {
  return (
    <mesh receiveShadow castShadow position={[0, 0.06, 0]}>
      <cylinderGeometry args={[2.1, 2.1, 0.12, 72]} />
      <meshStandardMaterial color="#8b5a2b" roughness={0.85} />
    </mesh>
  );
}

function ScatterBuild({ dish, ids, active }: { dish: Dish; ids: string[]; active: Set<string> }) {
  const radius = dish.build === "pizza" ? 1.65 : dish.build === "bowl" ? 1.3 : 1.45;
  const floor = dish.build === "bowl" ? 0.15 : 0.12;

  // 1) layers and fill
  let y = floor;
  const layers: { id: string; at: number; on: boolean; bulk: boolean }[] = [];
  const pieces: string[] = [];
  ids.forEach((id, idx) => {
    const ing = INGREDIENTS[id];
    const isBulkFill = BULK.includes(ing.shape) && idx === 0 && dish.build !== "pizza";
    if (DISC.includes(ing.shape) || isBulkFill) {
      const on = active.has(id);
      layers.push({ id, at: y, on, bulk: isBulkFill });
      if (on) y += isBulkFill ? 0.32 : LAYER_H[ing.shape];
    } else pieces.push(id);
  });
  const top = y;

  return (
    <group position={[0, -0.6, 0]}>
      {dish.build === "bowl" && <Bowl />}
      {dish.build === "plate" && <Plate />}
      {dish.build === "pizza" && <Board />}

      {layers.map((l, i) => {
        const ing = INGREDIENTS[l.id];
        return (
          <Animated key={l.id} on={l.on} target={[0, l.at, 0]} delay={i * 120}>
            {l.bulk ? (
              <group>
                <mesh castShadow receiveShadow scale={[1, 0.28, 1]} position={[0, 0.12, 0]}>
                  <sphereGeometry args={[radius * 1.05, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color={ing.color} roughness={0.6} />
                </mesh>
                {Array.from({ length: 14 }).map((_, k) => {
                  const a = k * 2.399, rr = radius * 0.8 * Math.sqrt((k + 0.5) / 14);
                  return (
                    <group key={k} position={[Math.cos(a) * rr, 0.38 - (rr / radius) * 0.22, Math.sin(a) * rr]} rotation={[0, a, 0]}>
                      <PieceMesh ingredient={ing} />
                    </group>
                  );
                })}
              </group>
            ) : (
              <group>
                <LayerMesh ingredient={ing} radius={radius} round />
                {dish.build === "pizza" && ing.shape === "base" && (
                  <mesh castShadow position={[0, LAYER_H.base, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[radius * 0.97, 0.13, 16, 72]} />
                    <meshStandardMaterial color="#d9a35c" roughness={0.8} />
                  </mesh>
                )}
              </group>
            )}
          </Animated>
        );
      })}

      {pieces.map((id, j) => {
        const ing = INGREDIENTS[id];
        const on = active.has(id);
        if (ing.shape === "drizzle") {
          return (
            <Animated key={id} on={on} target={[0, top + 0.28 + j * 0.03, 0]} delay={400 + j * 120}>
              <PieceMesh ingredient={ing} />
            </Animated>
          );
        }
        const count = ing.shape === "sphere" ? 5 : 7;
        return Array.from({ length: count }).map((_, k) => {
          const a = k * ((Math.PI * 2) / count) + j * 1.1 + seeded(j * 7 + k) * 0.6;
          const rr = radius * (0.25 + 0.55 * seeded(j * 13 + k * 3));
          return (
            <Animated
              key={`${id}-${k}`}
              on={on}
              target={[Math.cos(a) * rr, top + 0.14 + seeded(k + j) * 0.08, Math.sin(a) * rr]}
              rotation={[0, a, 0]}
              delay={400 + j * 120 + k * 35}
            >
              <PieceMesh ingredient={ing} />
            </Animated>
          );
        });
      })}
    </group>
  );
}

export default function FoodBuilder3D({ dish, active }: { dish: Dish; active: Set<string> }) {
  const ids = useMemo(() => buildOrder(dish), [dish]);
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 3.6, 7.6], fov: 38 }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 2, -3]} intensity={18} color="#ff8a3d" />
      <pointLight position={[3, 1, 4]} intensity={8} color="#ffd29d" />
      <Suspense fallback={null}>
        {dish.build === "stack" ? <StackBuild ids={ids} active={active} /> : <ScatterBuild dish={dish} ids={ids} active={active} />}
      </Suspense>
      <ContactShadows position={[0, -0.62, 0]} opacity={0.55} scale={9} blur={2.6} far={4} />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.3} minPolarAngle={0.5} maxPolarAngle={1.45} />
    </Canvas>
  );
}
