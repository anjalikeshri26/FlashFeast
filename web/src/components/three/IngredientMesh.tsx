import { useMemo } from "react";
import type { Ingredient, Shape } from "../../types";

/** Height of each ingredient when stacked as a layer (burger-style) */
export const LAYER_H: Record<Shape, number> = {
  bunTop: 0.78, bunBottom: 0.38, patty: 0.34, cheese: 0.06, leaf: 0.1, slice: 0.14, ring: 0.2,
  sauce: 0.05, chunk: 0.22, sphere: 0.3, grain: 0.2, noodle: 0.25, base: 0.16, wrap: 0.08, drizzle: 0.06,
};

function Mat({ color, rough = 0.6, flat = false }: { color: string; rough?: number; flat?: boolean }) {
  return <meshStandardMaterial color={color} roughness={rough} metalness={0.05} flatShading={flat} />;
}

/** Sesame seeds sprinkled over the top bun */
function useSeeds(count = 22) {
  return useMemo(() => {
    const seeds: { pos: [number, number, number]; rot: [number, number, number] }[] = [];
    for (let i = 0; i < count; i++) {
      const theta = 0.25 + ((i * 0.618) % 1) * 1.05; // polar angle
      const phi = i * 2.399; // golden angle
      const R = 1.27;
      seeds.push({
        pos: [R * Math.sin(theta) * Math.cos(phi), R * Math.cos(theta) * 0.62, R * Math.sin(theta) * Math.sin(phi)],
        rot: [Math.PI / 2 - theta, phi, 0],
      });
    }
    return seeds;
  }, [count]);
}

/** A full-size layer, origin at its bottom face so layers can be stacked */
export function LayerMesh({ ingredient, radius = 1.25, round = false }: { ingredient: Ingredient; radius?: number; round?: boolean }) {
  const { shape, color } = ingredient;
  const h = LAYER_H[shape];
  const seeds = useSeeds();

  switch (shape) {
    case "bunTop":
      return (
        <group>
          <mesh castShadow receiveShadow scale={[1, 0.62, 1]}>
            <sphereGeometry args={[1.27, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Mat color={color} rough={0.42} />
          </mesh>
          {seeds.map((s, i) => (
            <mesh key={i} position={s.pos} rotation={s.rot}>
              <capsuleGeometry args={[0.025, 0.06, 4, 8]} />
              <Mat color="#fff4d6" />
            </mesh>
          ))}
        </group>
      );
    case "bunBottom":
      return (
        <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
          <cylinderGeometry args={[1.27, 1.2, h, 48]} />
          <Mat color={color} rough={0.5} />
        </mesh>
      );
    case "patty":
      return (
        <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
          <cylinderGeometry args={[1.32, 1.3, h, 40, 2]} />
          <Mat color={color} rough={0.95} flat />
        </mesh>
      );
    case "cheese":
      if (round) {
        // melted cheese on pizzas / plates
        return (
          <mesh castShadow position={[0, h / 2, 0]}>
            <cylinderGeometry args={[radius * 0.9, radius * 0.92, h, 48]} />
            <Mat color={color} rough={0.25} />
          </mesh>
        );
      }
      return (
        <mesh castShadow position={[0, h / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[radius * 1.9, h, radius * 1.9]} />
          <Mat color={color} rough={0.3} />
        </mesh>
      );
    case "leaf":
      return (
        <mesh castShadow position={[0, h / 2, 0]} rotation={[0, 0.3, 0]}>
          <cylinderGeometry args={[radius * 1.15, radius * 1.1, h, 9]} />
          <Mat color={color} rough={0.7} flat />
        </mesh>
      );
    case "slice":
      return (
        <group>
          {[[-0.45, 0.1], [0.45, -0.1], [0, 0.55]].map(([x, z], i) => (
            <mesh key={i} castShadow position={[x, h / 2, z]}>
              <cylinderGeometry args={[0.55, 0.55, h, 28]} />
              <Mat color={color} rough={0.35} />
            </mesh>
          ))}
        </group>
      );
    case "ring":
      return (
        <group>
          {[[-0.4, 0], [0.4, 0.15], [0, -0.45]].map(([x, z], i) => (
            <mesh key={i} castShadow position={[x, h / 2, z]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.45, 0.08, 12, 36]} />
              <Mat color={color} rough={0.4} />
            </mesh>
          ))}
        </group>
      );
    case "sauce":
      return (
        <mesh position={[0, h / 2, 0]}>
          <cylinderGeometry args={[radius * 0.96, radius * 0.96, h, 48]} />
          <Mat color={color} rough={0.15} />
        </mesh>
      );
    default:
      return (
        <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
          <cylinderGeometry args={[radius, radius * 0.98, h, 48]} />
          <Mat color={color} rough={0.55} />
        </mesh>
      );
  }
}

/** Small scattered pieces for bowls, plates and pizza toppings */
export function PieceMesh({ ingredient }: { ingredient: Ingredient }) {
  const { shape, color } = ingredient;
  switch (shape) {
    case "slice":
      return (<mesh castShadow><cylinderGeometry args={[0.3, 0.3, 0.07, 24]} /><Mat color={color} rough={0.35} /></mesh>);
    case "ring":
      return (<mesh castShadow rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.055, 10, 24]} /><Mat color={color} rough={0.4} /></mesh>);
    case "chunk":
      return (<mesh castShadow><boxGeometry args={[0.3, 0.24, 0.3]} /><Mat color={color} rough={0.7} /></mesh>);
    case "sphere":
      return (<mesh castShadow><sphereGeometry args={[0.2, 24, 16]} /><Mat color={color} rough={0.35} /></mesh>);
    case "grain":
      return (<mesh castShadow rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.05, 0.12, 4, 8]} /><Mat color={color} rough={0.5} /></mesh>);
    case "noodle":
      return (<mesh castShadow><torusKnotGeometry args={[0.2, 0.045, 64, 8, 2, 3]} /><Mat color={color} rough={0.45} /></mesh>);
    case "leaf":
      return (<mesh castShadow rotation={[0.2, 0, 0.3]}><cylinderGeometry args={[0.28, 0.22, 0.03, 6]} /><Mat color={color} rough={0.6} flat /></mesh>);
    case "drizzle":
      return (<mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.7, 0.04, 8, 64]} /><Mat color={color} rough={0.1} /></mesh>);
    case "cheese":
    case "sauce":
      return (<mesh><sphereGeometry args={[0.22, 20, 12]} /><Mat color={color} rough={0.2} /></mesh>);
    default:
      return (<mesh castShadow><sphereGeometry args={[0.18, 16, 12]} /><Mat color={color} /></mesh>);
  }
}
