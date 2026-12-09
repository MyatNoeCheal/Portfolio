import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useContext, useMemo, useRef } from "react";
import * as THREE from "three";
import { certificates } from "../data/certificates";
import type { Certificate } from "../data/types";
import { STAR5 } from "./AboutWall";
import { Books, Box, M, Plant, Vine } from "./Furniture";
import { CertFrame, Glow, Hot, SceneCtx } from "./Zones";

type V3 = [number, number, number];

// Certificates wall, in the wall's local frame (wall at z = 0, +z into the room).
// The glass panel sits on the right of the screen, so the gallery is left of centre.
export default function CertificatesWall() {
  const api = useContext(SceneCtx);
  const list = [...certificates].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const n = Math.max(2, list.length);
  const xs = n <= 2 ? [-1.25, 0.0] : [-1.75, -0.85, 0.05, 0.95].slice(0, n);
  return (
    <group>
      {/* frames, each lit by a spotlight from above */}
      {xs.map((x, i) => {
        const cert = list[i] as Certificate | undefined;
        return (
          <group key={i}>
            <Spot p={[x, 3.35, 0.02]} />
            <Hot onClick={() => (cert ? api.openCert(cert.id) : api.go("certificates"))} lift={[0, 0.02, 0.08]}>
              <CertFrame p={[x, 1.95, 0.05]} cert={cert} seed={i} />
            </Hot>
          </group>
        );
      })}

      {/* lit shelves: top left with a hanging plant, top right with books, low left with stacks */}
      <Shelf p={[-2.05, 2.95, 0]} w={1.0} />
      <Books from={-1.9} to={-1.6} y={2.975} z={0.13} seed={13} />
      <Plant p={[-2.3, 2.975, 0.15]} s={0.95} />
      <Vine p={[-2.25, 2.98, 0.24]} len={1.7} />
      <Vine p={[-2.37, 2.98, 0.22]} len={1.2} />
      <Shelf p={[0.95, 2.85, 0]} w={0.95} />
      <Books from={0.6} to={1.1} y={2.875} z={0.13} seed={17} />
      <Shelf p={[-2.1, 0.8, 0]} w={1.0} />
      <Books from={-2.5} to={-2.2} y={0.825} z={0.13} seed={19} />
      <Stack p={[-1.9, 0.825, 0.15]} />

      <Pedestal p={[-0.6, 0, 0.85]} s={0.82} />
      <Plant p={[1.05, 0, 0.5]} tall s={1.05} />
    </group>
  );
}

// ---------------------------------------------------------------------
function Shelf({ p, w }: { p: V3; w: number }) {
  return (
    <group position={p}>
      <Box p={[0, 0, 0.14]} s={[w, 0.05, 0.28]} m={M.white} />
      <Box p={[0, -0.03, 0.26]} s={[w - 0.08, 0.012, 0.012]} m={M.neon} />
      <Glow p={[0, -0.12, 0.08]} s={0.75} opacity={0.25} />
    </group>
  );
}

function Stack({ p }: { p: V3 }) {
  const cols = ["#3d3550", "#efe8e2", "#8a7a6a", "#5b4a8a"];
  return (
    <group position={p}>
      {cols.map((c, i) => (
        <RoundedBox key={c} args={[0.3 - (i % 2) * 0.03, 0.045, 0.21]} radius={0.008} smoothness={3} position={[0, 0.023 + i * 0.046, 0]} rotation={[0, (i % 2 ? 1 : -1) * 0.08, 0]}>
          <meshStandardMaterial color={c} roughness={0.6} />
        </RoundedBox>
      ))}
    </group>
  );
}

/** Small recessed downlight with a soft wash of light on the wall below it. */
let washTex: THREE.Texture | null = null;
function Spot({ p }: { p: V3 }) {
  if (!washTex) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 256;
    const g = c.getContext("2d")!;
    // an elliptical pool, brightest at the top, fading to nothing well inside the edges
    g.setTransform(1, 0, 0, 2.6, 0, 0);
    const grd = g.createRadialGradient(64, 6, 2, 64, 6, 60);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.4, "rgba(255,255,255,0.4)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 100);
    washTex = new THREE.CanvasTexture(c);
  }
  return (
    <group position={p}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0.06]} material={M.whiteGloss}><cylinderGeometry args={[0.07, 0.07, 0.04, 40]} /></mesh>
      <mesh position={[0, 0.0, 0.085]}><circleGeometry args={[0.045, 32]} /><meshBasicMaterial color="#fff6e6" toneMapped={false} /></mesh>
      <mesh position={[0, -0.75, 0.01]}>
        <planeGeometry args={[1.3, 1.6]} />
        <meshBasicMaterial map={washTex} color="#ffd9b0" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

let marbleTex: THREE.Texture | null = null;
function marble() {
  if (marbleTex) return marbleTex;
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f7f4f6";
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = `rgba(150,140,160,${0.12 + (i % 4) * 0.06})`;
    g.lineWidth = 0.8 + (i % 3) * 0.8;
    g.beginPath();
    let x = (i * 71) % 512, y = 0;
    g.moveTo(x, y);
    while (y < 256) { x += Math.sin(y * 0.05 + i) * 9 + 4; y += 14; g.lineTo(x, y); }
    g.stroke();
  }
  marbleTex = new THREE.CanvasTexture(c);
  marbleTex.colorSpace = THREE.SRGBColorSpace;
  marbleTex.wrapS = THREE.RepeatWrapping;
  return marbleTex;
}

function Pedestal({ p, s = 1 }: { p: V3; s?: number }) {
  const stone = useMemo(() => new THREE.MeshPhysicalMaterial({ map: marble(), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 }), []);
  const neon = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0ccff", emissive: "#a274ff", emissiveIntensity: 2.2, toneMapped: false }), []);
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd9b8", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), []);
  return (
    <group position={p} scale={s}>
      {/* two marble steps edged with violet light, then the column */}
      {[
        [0.98, 0.1, 0.05],
        [0.78, 0.1, 0.15],
      ].map(([r, h, y], i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} material={stone}><cylinderGeometry args={[r, r + 0.02, h, 96]} /></mesh>
          <mesh position={[0, y - h / 2 + 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={neon}><torusGeometry args={[r + 0.015, 0.008, 8, 128]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.43, 0]} material={stone}><cylinderGeometry args={[0.5, 0.52, 0.46, 96]} /></mesh>
      <mesh position={[0, 0.665, 0]} material={stone}><cylinderGeometry args={[0.53, 0.53, 0.03, 96]} /></mesh>
      {[1.25, 1.6].map((r) => (
        <mesh key={r} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={halo}><ringGeometry args={[r, r + 0.016, 128]} /></mesh>
      ))}
      <Trophy p={[0, 0.68, 0]} />
    </group>
  );
}

/** A gold laurel wreath around a star, on a wooden base. Decorative only: the plate carries no award text. */
function Trophy({ p }: { p: V3 }) {
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#ffd36e", metalness: 0.75, roughness: 0.2, clearcoat: 0.8, emissive: "#8a5a10", emissiveIntensity: 0.45 }), []);
  const wood = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#3b2418", roughness: 0.35, clearcoat: 0.8 }), []);
  const leaves = useMemo(() => {
    const out: { p: V3; r: number; s: number }[] = [];
    for (const side of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const a = (-100 + k * 19) * (Math.PI / 180); // sweep up from the bottom
        const R = 0.27;
        out.push({ p: [side * Math.cos(a) * R, Math.sin(a) * R, 0], r: side * (a - 0.4), s: 1 - k * 0.04 });
      }
    }
    return out;
  }, []);
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.3; });
  return (
    <group position={p}>
      <RoundedBox args={[0.42, 0.14, 0.28]} radius={0.02} smoothness={4} position={[0, 0.07, 0]} material={wood} />
      <RoundedBox args={[0.26, 0.06, 0.01]} radius={0.004} smoothness={2} position={[0, 0.07, 0.142]} material={gold} />
      <mesh position={[0, 0.18, 0]} material={gold}><cylinderGeometry args={[0.07, 0.11, 0.08, 48]} /></mesh>
      <mesh position={[0, 0.26, 0]} material={gold}><cylinderGeometry args={[0.025, 0.04, 0.1, 32]} /></mesh>
      <group ref={g} position={[0, 0.58, 0]}>
        {leaves.map((l, i) => (
          <mesh key={i} position={l.p} rotation={[0, 0, l.r]} scale={[0.034 * l.s, 0.085 * l.s, 0.018]} material={gold}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
        ))}
        <mesh geometry={STAR5} material={gold} scale={0.14} />
      </group>
      <Glow p={[0, 0.58, 0.1]} s={1.3} color="#ffd38a" opacity={0.45} />
    </group>
  );
}
