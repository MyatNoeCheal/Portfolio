import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { badgeFor, HOLO_SKILLS } from "../data/skillBadges";
import { FONT, roundRect, SERIF, useCanvasTexture } from "./canvasTex";
import { Books, Box, M, Plant, Vine } from "./Furniture";
import { Glow } from "./Zones";

type V3 = [number, number, number];

// Skills wall, in the wall's local frame (wall at z = 0, +z into the room).
// The glass panel sits on the left of the screen, so the projector stands right of centre.
export default function SkillsWall() {
  return (
    <group>
      {/* lit floating shelves behind, with books and a trailing plant */}
      {[1.35, 2.0, 2.65].map((y, i) => (
        <group key={y}>
          <Box p={[-0.75, y, 0.15]} s={[1.3, 0.05, 0.3]} m={M.white} />
          <Box p={[-0.75, y - 0.03, 0.31]} s={[1.22, 0.012, 0.012]} m={M.neon} />
          <Glow p={[-0.75, y - 0.12, 0.1]} s={0.8} opacity={0.22} />
          <Books from={-1.35 + i * 0.12} to={-0.85 + i * 0.1} y={y + 0.025} z={0.14} seed={i + 11} />
        </group>
      ))}
      <Plant p={[-0.35, 2.675, 0.15]} s={0.9} />
      <Vine p={[-0.27, 2.7, 0.24]} len={1.6} />
      <Vine p={[-0.42, 2.7, 0.26]} len={1.1} />
      <Plant p={[-0.3, 1.375, 0.15]} s={0.7} />

      <Projector p={[0.95, 0, 0.8]} s={0.82} />
      <Plant p={[2.5, 0, 0.5]} tall s={1.15} />
    </group>
  );
}

// ---------------------------------------------------------------------
const chrome = new THREE.MeshPhysicalMaterial({ color: "#f4f1f8", metalness: 0.45, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
const neonViolet = new THREE.MeshStandardMaterial({ color: "#d9c6ff", emissive: "#a274ff", emissiveIntensity: 2.4, toneMapped: false });
const additive = (color: string, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });

function Projector({ p, s = 1 }: { p: V3; s?: number }) {
  const orbitA = useRef<THREE.Group>(null);
  const orbitB = useRef<THREE.Group>(null);
  const orbitC = useRef<THREE.Group>(null);
  const tiles = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (orbitA.current) orbitA.current.rotation.y += dt * 0.35;
    if (orbitB.current) orbitB.current.rotation.y -= dt * 0.25;
    if (orbitC.current) orbitC.current.rotation.y += dt * 0.18;
    if (tiles.current) tiles.current.rotation.y = Math.sin(t * 0.25) * 0.12; // gentle sway, never a full spin
    if (disc.current) (disc.current.material as THREE.MeshBasicMaterial).opacity = 0.55 + Math.sin(t * 2) * 0.12;
  });
  const beam = useMemo(() => additive("#b48cff", 0.045), []);
  return (
    <group position={p} scale={s}>
      {/* three-tier chrome platform, each step edged with violet light */}
      {[
        [1.05, 1.12, 0.12, 0.06],
        [0.82, 0.88, 0.1, 0.17],
        [0.6, 0.65, 0.08, 0.26],
      ].map(([rt, rb, h, y], i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} material={chrome}><cylinderGeometry args={[rt, rb, h, 96]} /></mesh>
          <mesh position={[0, y + h / 2, 0]} rotation={[Math.PI / 2, 0, 0]} material={neonViolet}><torusGeometry args={[rt - 0.01, 0.008, 8, 128]} /></mesh>
        </group>
      ))}
      <mesh ref={disc} position={[0, 0.305, 0]} rotation={[-Math.PI / 2, 0, 0]} material={additive("#c9a8ff", 0.45)}><circleGeometry args={[0.5, 64]} /></mesh>
      {[0.2, 0.32, 0.42].map((r) => (
        <mesh key={r} position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]} material={additive("#ffffff", 0.7)}><ringGeometry args={[r, r + 0.008, 96]} /></mesh>
      ))}
      {/* light beam */}
      <mesh position={[0, 1.6, 0]} material={beam}><cylinderGeometry args={[1.0, 0.5, 2.6, 64, 1, true]} /></mesh>
      <Glow p={[0, 0.4, 0]} s={1.8} color="#b48cff" opacity={0.4} />
      {/* floor halo rings */}
      {[1.35, 1.7].map((r) => (
        <mesh key={r} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={additive("#d6bcff", 0.55)}><ringGeometry args={[r, r + 0.015, 128]} /></mesh>
      ))}

      {/* tilted orbit rings */}
      <group ref={orbitA} position={[0, 1.45, 0]}><mesh rotation={[Math.PI / 2 - 0.25, 0.1, 0]} material={additive("#e6d6ff", 0.75)}><torusGeometry args={[1.05, 0.006, 8, 160]} /></mesh></group>
      <group ref={orbitB} position={[0, 2.25, 0]}><mesh rotation={[Math.PI / 2 + 0.18, -0.15, 0]} material={additive("#ffe6c4", 0.6)}><torusGeometry args={[1.1, 0.005, 8, 160]} /></mesh></group>
      <group ref={orbitC} position={[0, 0.85, 0]}><mesh rotation={[Math.PI / 2 - 0.1, 0, 0.1]} material={additive("#c9a8ff", 0.6)}><torusGeometry args={[1.15, 0.006, 8, 160]} /></mesh></group>

      <CodeMark p={[0, 1.6, 0.35]} />

      {/* glass skill cubes on a gentle arc, three rows of three */}
      <group ref={tiles}>
        {HOLO_SKILLS.map((name, i) => {
          const row = Math.floor(i / 3), col = (i % 3) - 1;
          const y = [2.75, 2.15, 1.05][row];
          const a = col * 0.5;
          const R = 0.95;
          return <SkillCube key={name} name={name} p={[Math.sin(a) * R, y, Math.cos(a) * R - 0.55]} ry={a} phase={i * 0.7} />;
        })}
      </group>
    </group>
  );
}

/** The glowing </> mark floating in the middle of the projection. */
function CodeMark({ p }: { p: V3 }) {
  const geos = useMemo(() => {
    const opts = { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4 };
    const chevron = (dir: 1 | -1) => {
      const s = new THREE.Shape();
      const w = 0.07;
      s.moveTo(0, 0.2); s.lineTo(-0.17 * dir, 0); s.lineTo(0, -0.2);
      s.lineTo(w * dir * 0.6, -0.2 + w); s.lineTo(-0.17 * dir + w * dir * 1.3, 0); s.lineTo(w * dir * 0.6, 0.2 - w);
      s.closePath();
      return new THREE.ExtrudeGeometry(s, opts);
    };
    const slash = new THREE.Shape();
    slash.moveTo(0.06, 0.26); slash.lineTo(0.12, 0.26); slash.lineTo(-0.06, -0.26); slash.lineTo(-0.12, -0.26); slash.closePath();
    return { l: chevron(1), r: chevron(-1), s: new THREE.ExtrudeGeometry(slash, opts) };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a47bff", emissive: "#7b3cff", emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.1, toneMapped: false }), []);
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    g.current.position.y = p[1] + Math.sin(clock.elapsedTime * 1.1) * 0.04;
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.25;
  });
  return (
    <group ref={g} position={p}>
      <mesh geometry={geos.l} material={mat} position={[-0.2, 0, 0]} />
      <mesh geometry={geos.s} material={mat} position={[0, 0, 0]} />
      <mesh geometry={geos.r} material={mat} position={[0.2, 0, 0]} />
      <Glow p={[0, 0, -0.05]} s={1.1} color="#a070ff" opacity={0.4} />
    </group>
  );
}

const glass = new THREE.MeshPhysicalMaterial({ color: "#f6f0ff", roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false });
const edge = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, toneMapped: false });

function SkillCube({ name, p, ry, phase }: { name: string; p: V3; ry: number; phase: number }) {
  const b = badgeFor(name);
  const tex = useCanvasTexture(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // badge: rounded square in the technology's colour
    roundRect(g, 46, 30, 164, 164, 40);
    const grd = g.createLinearGradient(46, 30, 210, 194);
    grd.addColorStop(0, b.bg[0]);
    grd.addColorStop(1, b.bg[1]);
    g.fillStyle = grd;
    g.shadowColor = "rgba(90,60,160,0.35)";
    g.shadowBlur = 16;
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = "rgba(255,255,255,0.22)";
    roundRect(g, 54, 38, 148, 60, 30);
    g.fill();
    g.fillStyle = b.fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${b.label.length > 2 ? 58 : 76}px ${SERIF}`;
    g.fillText(b.label, 128, 116);
    g.font = `700 26px ${FONT}`;
    g.fillStyle = "#3b2d55";
    g.fillText(name, 128, 228);
  });
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame(({ clock }, dt) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.position.y = p[1] + Math.sin(t * 1.2 + phase) * 0.035;
    ref.current.rotation.y = ry + Math.sin(t * 0.7 + phase) * 0.12;
    const s = ref.current.scale.x + ((hover ? 1.12 : 1) - ref.current.scale.x) * Math.min(1, dt * 10);
    ref.current.scale.setScalar(s);
  });
  return (
    <group ref={ref} position={p} rotation={[0, ry, 0]} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
      <RoundedBox args={[0.42, 0.42, 0.42]} radius={0.06} smoothness={4} material={glass} />
      <mesh position={[0, 0, 0.215]}>
        <planeGeometry args={[0.4, 0.4]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* bright rim on the front face */}
      <mesh position={[0, 0, 0.212]} material={edge}><ringGeometry args={[0.285, 0.292, 4, 1, Math.PI / 4]} /></mesh>
      <Glow p={[0, 0, -0.05]} s={0.75} color="#d9c2ff" opacity={hover ? 0.6 : 0.3} />
    </group>
  );
}
