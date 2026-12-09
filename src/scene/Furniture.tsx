import { Billboard, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { SERIF, useCanvasTexture } from "./canvasTex";

type V3 = [number, number, number];

// ---------- palette (matches the original room) ----------
export const C = {
  wall: "#f7f0ec",
  wallShade: "#efe5e0",
  white: "#fdfbfa",
  lilac: "#e3d8f2",
  lilacDeep: "#6d4bc0",
  slate: "#3a2468",
  neon: "#ffd2a6",
  wood: "#d8c3ad",
  leaf: "#6f9a5a",
  leafDark: "#4f7a45",
  pot: "#f3f0f6",
  gold: "#d9b878",
};

const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...extra });

export const M = {
  wall: std(C.wall, { roughness: 0.95 }),
  white: std(C.white, { roughness: 0.55 }),
  whiteGloss: std("#ffffff", { roughness: 0.25 }),
  lilac: std(C.lilac, { roughness: 0.9 }),
  slate: std(C.slate, { roughness: 0.5 }),
  black: std("#1d1a28", { roughness: 0.35, metalness: 0.3 }),
  metal: std("#cfcbd8", { roughness: 0.3, metalness: 0.8 }),
  leaf: std(C.leaf, { roughness: 0.8 }),
  leafDark: std(C.leafDark, { roughness: 0.8 }),
  pot: std(C.pot, { roughness: 0.4 }),
  neon: new THREE.MeshStandardMaterial({ color: C.neon, emissive: C.neon, emissiveIntensity: 3.2, toneMapped: false }),
  ledWarm: new THREE.MeshStandardMaterial({ color: "#fff4ea", emissive: "#fff1e2", emissiveIntensity: 2.2, toneMapped: false }),
  wood: new THREE.MeshPhysicalMaterial({ color: "#6a4630", roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  gold: std("#e3b562", { roughness: 0.25, metalness: 0.85, emissive: "#6b4a10", emissiveIntensity: 0.3 }),
  goldDeep: std("#c9923e", { roughness: 0.3, metalness: 0.8 }),
  purpleRibbon: std("#6d4bc0", { roughness: 0.6 }),
  glass: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transmission: 0.9, thickness: 0.05, transparent: true, opacity: 0.35 }),
};

// Every box gets softly rounded edges (real furniture has no razor corners).
// Geometries are cached by size so repeated pieces share one buffer.
const geoCache = new Map<string, THREE.BufferGeometry>();
export function softBox(s: V3) {
  const key = s.map((v) => v.toFixed(3)).join(",");
  let g = geoCache.get(key);
  if (!g) {
    const min = Math.min(...s);
    const rad = Math.min(0.045, min * 0.42);
    g = rad < 0.004 ? new THREE.BoxGeometry(...s) : new RoundedBoxGeometry(s[0], s[1], s[2], 3, rad);
    geoCache.set(key, g);
  }
  return g;
}
export function Box({ p, s, m, r, cast = false, receive = true }: { p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean; receive?: boolean }) {
  return <mesh position={p} rotation={r} material={m} geometry={softBox(s)} castShadow={cast} receiveShadow={receive} />;
}

// ---------- instanced books ----------
const BOOK_GEO = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
const BOOK_COLORS = ["#3d3550", "#f4efea", "#c9b8e8", "#8a7a6a", "#e8dccf", "#5b4a8a", "#b59a7c"];
export function Books({ from, to, y, z, depth = 0.22, seed = 1, axis = "x" }: { from: number; to: number; y: number; z: number; depth?: number; seed?: number; axis?: "x" | "z" }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const out: { pos: number; w: number; h: number; c: string; tilt: number }[] = [];
    let x = from;
    let i = seed * 7;
    while (x < to) {
      const w = 0.035 + ((i * 17) % 5) * 0.008;
      const h = 0.2 + ((i * 31) % 7) * 0.018;
      const gap = i % 11 === 0 ? 0.12 : 0.004;
      out.push({ pos: x + w / 2, w, h, c: BOOK_COLORS[(i * 5) % BOOK_COLORS.length], tilt: i % 13 === 0 ? 0.25 : 0 });
      x += w + gap;
      i++;
    }
    return out;
  }, [from, to, seed]);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((b, i) => {
      if (axis === "x") m.position.set(b.pos, y + b.h / 2, z);
      else m.position.set(z, y + b.h / 2, b.pos);
      m.rotation.set(0, axis === "x" ? 0 : Math.PI / 2, b.tilt);
      m.scale.set(b.w, b.h, depth);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
      ref.current!.setColorAt(i, col.set(b.c));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [items, y, z, depth, axis]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <primitive object={BOOK_GEO} attach="geometry" />
      <meshStandardMaterial roughness={0.82} />
    </instancedMesh>
  );
}

// ---------- plants ----------
/** A real leaf outline (pointed tip, curved sides), bent along its length and cupped across it. */
function makeLeaf(len: number, wid: number) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.bezierCurveTo(wid * 0.9, len * 0.2, wid * 0.7, len * 0.75, 0, len);
  sh.bezierCurveTo(-wid * 0.7, len * 0.75, -wid * 0.9, len * 0.2, 0, 0);
  const g = new THREE.ShapeGeometry(sh, 10);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const t = y / len;
    pos.setZ(i, -t * t * len * 0.45 + (x * x) / wid * 0.6);
  }
  g.computeVertexNormals();
  return g;
}
const LEAF = makeLeaf(1, 0.42);
const POT = (() => {
  // ceramic pot with a rolled rim
  const pts = [[0, 0], [0.78, 0], [0.86, 0.06], [1, 0.9], [1.06, 0.92], [1.06, 1], [0.95, 1], [0.93, 0.96], [0, 0.96]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
})();
const leafMat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, side: THREE.DoubleSide });
const LEAF_M = [leafMat("#5f9450"), leafMat("#7aab5e"), leafMat("#4c7d43")];
const VINE_LEAF_MAT = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.78, side: THREE.DoubleSide });
const VINE_STEM_MAT = new THREE.MeshStandardMaterial({ color: "#527b42", roughness: 0.82 });
const POT_M = new THREE.MeshPhysicalMaterial({ color: "#f6f3f8", roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const SOIL_M = std("#5a4636", { roughness: 1 });

export function Plant({ p, s = 1, tall = false }: { p: V3; s?: number; tall?: boolean }) {
  const foliage = useRef<THREE.Group>(null);
  const leafInstances = useRef<THREE.InstancedMesh>(null);
  const reduced = useMemo(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false, []);
  const leaves = useMemo(() => {
    const out: { p: V3; r: V3; sc: number; m: number }[] = [];
    const n = tall ? 26 : 13;
    const top = tall ? 0.44 : 0.19;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996;
      const t = i / n;
      const h = top + 0.02 + (tall ? 0.15 + t * 0.85 : 0.02 + t * 0.2);
      const sc = (tall ? 0.34 : 0.15) * (1 - t * 0.35);
      // leaves rise from the centre and arch outward
      out.push({ p: [Math.cos(a) * 0.02, h, Math.sin(a) * 0.02], r: [0, -a + Math.PI / 2, 0], sc, m: i % 3 });
    }
    return out;
  }, [tall]);
  useLayoutEffect(() => {
    const mesh = leafInstances.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    leaves.forEach((leaf, i) => {
      dummy.position.set(...leaf.p);
      dummy.rotation.set(...leaf.r);
      dummy.rotateX(-(0.5 + (i % 4) * 0.22));
      dummy.scale.setScalar(leaf.sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.copy(LEAF_M[leaf.m].color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [leaves]);
  useFrame(({ clock }) => {
    if (reduced || !foliage.current) return;
    foliage.current.rotation.z = Math.sin(clock.elapsedTime * 0.55 + p[0]) * 0.009;
    foliage.current.rotation.x = Math.sin(clock.elapsedTime * 0.42 + p[2]) * 0.005;
  });
  const potH = tall ? 0.44 : 0.19;
  const potR = tall ? 0.21 : 0.1;
  return (
    <group position={p} scale={s}>
      <mesh geometry={POT} material={POT_M} scale={[potR, potH, potR]} castShadow receiveShadow />
      <mesh position={[0, potH * 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]} material={SOIL_M} receiveShadow><circleGeometry args={[potR * 0.92, 48]} /></mesh>
      <group ref={foliage}>
        <instancedMesh ref={leafInstances} args={[LEAF, VINE_LEAF_MAT, leaves.length]} castShadow />
      </group>
    </group>
  );
}

export function Vine({ p, len = 1.2 }: { p: V3; len?: number }) {
  const vineRef = useRef<THREE.Group>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const reduced = useMemo(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false, []);
  const vine = useMemo(() => {
    const main = Array.from({ length: Math.round(len * 20) }, (_, i) => [Math.sin(i * 0.58) * 0.085, -i * 0.052, Math.cos(i * 0.46) * 0.055] as V3);
    const leaves = main.map((q, i) => ({ p: q, size: 0.085 + (i % 4) * 0.008, phase: i }));
    const stems = [new THREE.CatmullRomCurve3(main.map((q) => new THREE.Vector3(...q)))];
    for (let i = 7, branch = 0; i < main.length - 3; i += 10, branch++) {
      const start = main[i];
      const side = branch % 2 ? -1 : 1;
      const reach = 0.2 + (branch % 3) * 0.035;
      const curvePoints: THREE.Vector3[] = [];
      for (let j = 0; j <= 5; j++) {
        const t = j / 5;
        const q: V3 = [start[0] + side * reach * t, start[1] - 0.12 * t, start[2] + 0.035 * Math.sin(t * Math.PI)];
        curvePoints.push(new THREE.Vector3(...q));
        if (j > 0 && j < 5 && j % 2 === 1) leaves.push({ p: q, size: 0.067 + (branch % 2) * 0.009, phase: i + j + branch });
      }
      stems.push(new THREE.CatmullRomCurve3(curvePoints));
      const tip = curvePoints[curvePoints.length - 1];
      const hangingPoints: THREE.Vector3[] = [];
      for (let j = 0; j <= 6; j++) {
        const t = j / 6;
        const q: V3 = [tip.x + side * 0.045 * Math.sin(t * Math.PI), tip.y - 0.34 * t, tip.z + 0.018 * Math.sin(t * Math.PI * 1.4)];
        hangingPoints.push(new THREE.Vector3(...q));
        if (j > 0 && j < 6 && j % 2 === 0) leaves.push({ p: q, size: 0.078 + (j % 2) * 0.01, phase: i + j + branch * 2 });
      }
      stems.push(new THREE.CatmullRomCurve3(hangingPoints));
    }
    return { leaves, stems };
  }, [len]);
  useLayoutEffect(() => {
    const mesh = leafRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    vine.leaves.forEach((leaf, i) => {
      dummy.position.set(...leaf.p);
      dummy.rotation.set(0.4 + (leaf.phase % 3) * 0.3, leaf.phase * 2.1, (leaf.phase % 2 ? 1 : -1) * 0.6);
      dummy.scale.setScalar(leaf.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.copy(LEAF_M[leaf.phase % 3].color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [vine]);
  useFrame(({ clock }) => {
    if (!reduced && vineRef.current) vineRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.35 + p[0]) * 0.006;
  });
  return (
    <group ref={vineRef} position={p}>
      {vine.stems.map((curve, i) => (
        <mesh key={`stem-${i}`} material={VINE_STEM_MAT}>
          <tubeGeometry args={[curve, Math.max(8, Math.round(len * 12)), i === 0 ? 0.008 : 0.005, 5, false]} />
        </mesh>
      ))}
      <instancedMesh ref={leafRef} args={[LEAF, VINE_LEAF_MAT, vine.leaves.length]} castShadow />
    </group>
  );
}

// ---------- desk area ----------
export function Desk() {
  return (
    <group>
      <Box p={[-2.4, 0.74, -4.5]} s={[4.0, 0.06, 0.9]} m={M.white} cast />
      {/* drawer unit + legs */}
      <Box p={[-3.95, 0.36, -4.5]} s={[0.9, 0.7, 0.82]} m={M.white} cast />
      {[0.12, 0.34, 0.56].map((y) => <Box key={y} p={[-3.95, y, -4.08]} s={[0.84, 0.005, 0.01]} m={M.lilac} cast={false} />)}
      <Box p={[-0.45, 0.36, -4.5]} s={[0.06, 0.72, 0.8]} m={M.white} cast />
      {/* keyboard + mouse */}
      <Box p={[-2.5, 0.785, -4.15]} s={[0.9, 0.025, 0.28]} m={M.slate} />
      <mesh position={[-1.8, 0.79, -4.12]} scale={[0.05, 0.025, 0.08]} material={M.white} castShadow>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>
      {/* pen cup + lamp */}
      <mesh position={[-3.85, 0.85, -4.78]} material={M.white} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.18, 32]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} p={[-3.85 + (i - 2) * 0.015, 1.0, -4.78]} s={[0.008, 0.22, 0.008]} r={[0, 0, (i - 2) * 0.12]} m={i % 2 ? M.slate : std(C.gold)} cast={false} />
      ))}
      <group position={[-0.62, 0.77, -4.75]}>
        <mesh position={[0, 0.2, 0]} material={M.white}><cylinderGeometry args={[0.02, 0.02, 0.4, 16]} /></mesh>
        <mesh position={[0, 0.46, 0]}><coneGeometry args={[0.16, 0.18, 48, 1, true]} /><meshStandardMaterial color="#fff1dc" emissive="#ffd9a8" emissiveIntensity={1.4} side={THREE.DoubleSide} /></mesh>
      </group>
      <Headphones p={[-3.8, 0.77, -4.08]} />
      <Mug p={[-0.8, 0.74, -4.1]} />
    </group>
  );
}

export function Headphones({ p }: { p: V3 }) {
  return (
    <group position={p} scale={1.22}>
      <Box p={[0, 0.025, 0]} s={[0.26, 0.045, 0.2]} m={M.slate} />
      <Box p={[0, 0.19, 0]} s={[0.045, 0.3, 0.045]} m={M.gold} />
      <mesh position={[0, 0.42, 0]} rotation={[0, Math.PI / 2, 0]} material={M.slate} castShadow>
        <torusGeometry args={[0.22, 0.035, 20, 56, Math.PI]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[0, 0.34, s * 0.19]} s={[0.065, 0.17, 0.04]} m={M.gold} />
          <mesh position={[0, 0.28, s * 0.22]} rotation={[Math.PI / 2, 0, 0]} material={M.slate} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.07, 48]} />
          </mesh>
          <mesh position={[0, 0.28, s * 0.26]} rotation={[Math.PI / 2, 0, 0]} material={M.lilac}>
            <torusGeometry args={[0.061, 0.014, 16, 40]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Mug({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.06, 0]} material={M.whiteGloss} castShadow>
        <cylinderGeometry args={[0.05, 0.045, 0.12, 40]} />
      </mesh>
      <mesh position={[0.055, 0.065, 0]} material={M.whiteGloss}>
        <torusGeometry args={[0.028, 0.008, 16, 32]} />
      </mesh>
    </group>
  );
}

export function Chair() {
  const fabric = useMemo(() => std("#e4e0ea", { roughness: 0.7 }), []);
  const mesh = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cfc8da", roughness: 0.6, transparent: true, opacity: 0.9, side: THREE.DoubleSide }), []);
  return (
    <group position={[-0.55, 0, -3.25]} rotation={[0, 0.55, 0]}>
      {/* five-star base with castors */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, -a, 0]}>
            <mesh position={[0.15, 0.09, 0]} rotation={[0, 0, Math.PI / 2 - 0.12]} material={M.metal}><capsuleGeometry args={[0.02, 0.28, 12, 24]} /></mesh>
            <mesh position={[0.3, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.black}><torusGeometry args={[0.022, 0.014, 20, 40]} /></mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.3, 0]} material={M.metal}><cylinderGeometry args={[0.028, 0.035, 0.38, 48]} /></mesh>
      {/* cushioned seat */}
      <RoundedBox args={[0.56, 0.1, 0.52]} radius={0.045} smoothness={5} position={[0, 0.52, 0]} material={fabric} />
      {/* curved mesh back on a spine */}
      <mesh position={[0, 0.66, 0.27]} rotation={[-0.15, 0, 0]} material={M.metal}><capsuleGeometry args={[0.018, 0.28, 12, 24]} /></mesh>
      <mesh position={[0, 1.05, -0.29]} rotation={[-0.12, 0, 0]} material={mesh}>
        <cylinderGeometry args={[0.6, 0.6, 0.72, 40, 1, true, -0.45, 0.9]} />
      </mesh>
      <RoundedBox args={[0.34, 0.12, 0.07]} radius={0.03} smoothness={4} position={[0, 1.5, 0.36]} rotation={[-0.15, 0, 0]} material={fabric} />
      {/* curved armrests */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.3, 0.52, 0.05]}>
          <mesh position={[0, 0.1, 0.05]} material={M.metal}><capsuleGeometry args={[0.016, 0.16, 12, 20]} /></mesh>
          <RoundedBox args={[0.07, 0.035, 0.3]} radius={0.016} smoothness={4} position={[0, 0.21, 0]} material={M.black} />
        </group>
      ))}
    </group>
  );
}

export function Shelves() {
  const ledStrip = (x0: number, x1: number, y: number) => <Box p={[(x0 + x1) / 2, y - 0.03, -4.72]} s={[x1 - x0, 0.01, 0.01]} m={M.neon} cast={false} />;
  return (
    <group>
      {[1.85, 2.45].map((y, i) => (
        <group key={y}>
          <Box p={[-2.7, y, -4.84]} s={[4.3, 0.04, 0.32]} m={M.white} />
          {ledStrip(-4.8, -0.6, y)}
          <Books from={-4.75} to={-3.4 + i * 0.8} y={y + 0.02} z={-4.86} seed={i + 1} />
          <Books from={-1.9 - i * 0.4} to={-0.7} y={y + 0.02} z={-4.86} seed={i + 4} />
        </group>
      ))}
      <Plant p={[-2.6, 1.87, -4.82]} s={1.1} />
      <Plant p={[-1.35, 2.47, -4.82]} s={0.9} />
      <Vine p={[-4.4, 1.85, -4.75]} len={0.9} />
      <Vine p={[-0.9, 2.45, -4.75]} len={1.3} />
    </group>
  );
}

export function NeonSign({ p = [-5.75, 1.45, -4.95] }: { p?: V3 }) {
  // the </> mark, built from glowing bars
  const bar = (p: V3, r: number, l: number) => (
    <mesh position={p} rotation={[0, 0, r]} material={M.neon}>
      <boxGeometry args={[l, 0.045, 0.03]} />
    </mesh>
  );
  return (
    <group position={p}>
      {bar([-0.33, 0.09, 0], 0.7, 0.26)}
      {bar([-0.33, -0.09, 0], -0.7, 0.26)}
      {bar([0, 0, 0], 1.25, 0.5)}
      {bar([0.33, 0.09, 0], -0.7, 0.26)}
      {bar([0.33, -0.09, 0], 0.7, 0.26)}
    </group>
  );
}

export function Banner({ p = [-3.3, 3.35, -4.96] }: { p?: V3 }) {
  const tex = useCanvasTexture(1024, 380, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, "#4a2f25");
    grd.addColorStop(1, "#6b4a3a");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fbf3ec";
    g.textAlign = "center";
    g.font = `600 78px ${SERIF}`;
    g.fillText("Build. Analyze. Innovate.", w / 2, 165);
    g.font = `400 46px ${SERIF}`;
    g.fillStyle = "#e8d4c4";
    g.fillText("For a Better Tomorrow.", w / 2, 250);
  });
  return (
    <group position={p}>
      <mesh>
        <planeGeometry args={[2.9, 1.08]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
      <Box p={[0, 0.56, 0.01]} s={[2.98, 0.02, 0.02]} m={M.neon} cast={false} />
      <Box p={[0, -0.56, 0.01]} s={[2.98, 0.02, 0.02]} m={M.neon} cast={false} />
      <Box p={[-1.49, 0, 0.01]} s={[0.02, 1.14, 0.02]} m={M.neon} cast={false} />
      <Box p={[1.49, 0, 0.01]} s={[0.02, 1.14, 0.02]} m={M.neon} cast={false} />
    </group>
  );
}

// ---------- lounge / window side ----------
export function CatBed({ p }: { p: V3 }) {
  const fur = useMemo(() => std("#f1ece6", { roughness: 0.92 }), []);
  const patch = useMemo(() => std("#8c7e89", { roughness: 0.95 }), []);
  const earInner = useMemo(() => std("#c98e9c", { roughness: 0.85 }), []);
  const nose = useMemo(() => std("#b96e7a", { roughness: 0.75 }), []);
  const eye = useMemo(() => std("#51414a", { roughness: 0.8 }), []);
  const bedPad = useMemo(() => std("#d8c8e8", { roughness: 0.95 }), []);
  const tail = useRef<THREE.Group>(null);
  const sleepMarks = useRef<THREE.Group>(null);
  const reducedMotion = useMemo(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false, []);
  const tailPath = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.13, -0.015, 0.015),
    new THREE.Vector3(0.22, 0.025, 0.12),
    new THREE.Vector3(0.18, 0.105, 0.2),
  ]), []);
  const sleepTexture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.font = "800 100px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(91,61,158,.3)"; ctx.shadowBlur = 8;
    ctx.fillStyle = "#8d72bb"; ctx.fillText("Z", 64, 64);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
  }, []);
  useFrame(({ clock }) => {
    if (reducedMotion) return;
    if (tail.current) tail.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.045;
    if (sleepMarks.current) {
      sleepMarks.current.position.y = 0.55 + Math.sin(clock.elapsedTime * 0.8) * 0.025;
      sleepMarks.current.rotation.z = Math.sin(clock.elapsedTime * 0.55) * 0.025;
    }
  });
  return (
    <group position={p}>
      <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.88, 1]} material={M.lilac} castShadow receiveShadow>
        <torusGeometry args={[0.3, 0.105, 28, 64]} />
      </mesh>
      <mesh position={[0, 0.035, 0]} scale={[0.265, 0.055, 0.265]} material={bedPad}>
        <sphereGeometry args={[1, 40, 28]} />
      </mesh>
      {/* curled body and tail */}
      <mesh position={[0, 0.18, -0.035]} scale={[0.22, 0.13, 0.255]} material={fur} castShadow>
        <sphereGeometry args={[1, 40, 28]} />
      </mesh>
      <mesh position={[-0.025, 0.285, -0.09]} scale={[0.145, 0.035, 0.14]} material={patch}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>
      <group ref={tail} position={[0.12, 0.17, -0.12]}>
        <mesh castShadow>
          <tubeGeometry args={[tailPath, 28, 0.03, 10, false]} />
          <meshStandardMaterial color="#8c7e89" roughness={0.95} />
        </mesh>
        <mesh position={[0.18, 0.105, 0.2]} material={patch} castShadow>
          <sphereGeometry args={[0.034, 16, 12]} />
        </mesh>
      </group>
      {/* face, pointed ears and closed sleepy eyes */}
      <mesh position={[0, 0.265, 0.16]} scale={[0.17, 0.145, 0.145]} material={fur} castShadow>
        <sphereGeometry args={[1, 40, 28]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.105, 0.365, 0.12]} rotation={[0, 0, -s * 0.16]} material={patch} castShadow>
            <coneGeometry args={[0.066, 0.14, 3]} />
          </mesh>
          <mesh position={[s * 0.105, 0.366, 0.158]} rotation={[0, 0, -s * 0.16]} material={earInner}>
            <coneGeometry args={[0.032, 0.084, 3]} />
          </mesh>
          <mesh position={[s * 0.061, 0.275, 0.291]} rotation={[0, 0, s * 0.12]} material={eye}>
            <torusGeometry args={[0.027, 0.006, 8, 24, Math.PI]} />
          </mesh>
          <mesh position={[s * 0.043, 0.218, 0.287]} scale={[0.052, 0.034, 0.035]} material={fur}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.235, 0.322]} rotation={[Math.PI / 2, 0, 0]} material={nose}>
        <coneGeometry args={[0.018, 0.028, 3]} />
      </mesh>
      <Billboard position={[0, 0, 0]}>
        <group ref={sleepMarks} position={[0.22, 0.55, 0.38]}>
          <mesh>
            <planeGeometry args={[0.15, 0.15]} />
            <meshBasicMaterial map={sleepTexture} transparent depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh position={[0.12, 0.15, 0]} scale={0.76}>
            <planeGeometry args={[0.15, 0.15]} />
            <meshBasicMaterial map={sleepTexture} transparent depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh position={[0.22, 0.29, 0]} scale={0.56}>
            <planeGeometry args={[0.15, 0.15]} />
            <meshBasicMaterial map={sleepTexture} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      </Billboard>
    </group>
  );
}

export function CoffeeTable({ p = [4.3, 0, 3.0] }: { p?: V3 }) {
  const spines = ["Data Science", "Cybersecurity", "Software Engineering", "Anime & Art"];
  return (
    <group position={p}>
      <mesh position={[0, 0.45, 0]} material={std("#f4f1f6", { roughness: 0.2 })} castShadow receiveShadow>
        <cylinderGeometry args={[0.65, 0.65, 0.05, 40]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={M.white}><cylinderGeometry args={[0.06, 0.18, 0.44, 32]} /></mesh>
      {spines.map((s, i) => <SpineBook key={s} title={s} y={0.475 + i * 0.065} rot={i * 0.06 - 0.08} />)}
      <Mug p={[-0.3, 0.475, 0.15]} />
      <CrystalBall p={[0.1, 0.475 + 4 * 0.065, -0.05]} />
    </group>
  );
}

function SpineBook({ title, y, rot }: { title: string; y: number; rot: number }) {
  const tex = useCanvasTexture(512, 64, (g, w, h) => {
    g.fillStyle = "#4b3a78";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f3eefc";
    g.font = `600 30px "Plus Jakarta Sans", system-ui, sans-serif`;
    g.textBaseline = "middle";
    g.fillText(title, 26, h / 2 + 2);
    g.strokeStyle = C.gold;
    g.lineWidth = 2;
    g.strokeRect(6, 6, w - 12, h - 12);
  });
  const mats = useMemo(() => {
    const side = std("#4b3a78");
    const pages = std("#f4efe6");
    const spine = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    // +x, −x, +y, −y, +z (spine faces the room), −z
    return [pages, pages, side, side, spine, pages];
  }, [tex]);
  return (
    <mesh position={[0.05, y + 0.03, 0.15]} rotation={[0, rot, 0]} material={mats} castShadow>
      <boxGeometry args={[0.62, 0.06, 0.42]} />
    </mesh>
  );
}

function CrystalBall({ p }: { p: V3 }) {
  const core = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (core.current) {
      core.current.rotation.y = clock.elapsedTime * 0.8;
      core.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2) * 0.08);
    }
  });
  return (
    <group position={p}>
      <mesh position={[0, 0.03, 0]} material={std(C.gold, { metalness: 0.7, roughness: 0.3 })}><cylinderGeometry args={[0.1, 0.12, 0.06, 40]} /></mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.15, 64, 48]} />
        <meshPhysicalMaterial color="#fff4ea" transmission={0.95} roughness={0.02} thickness={0.3} transparent opacity={0.5} />
      </mesh>
      <mesh ref={core} position={[0, 0.2, 0]}>
        <icosahedronGeometry args={[0.05, 0]} />
        <meshStandardMaterial color="#ffd9a8" emissive="#ffc890" emissiveIntensity={4} toneMapped={false} />
      </mesh>
    </group>
  );
}
