import { Billboard, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SERIF, useCanvasTexture } from "./canvasTex";
import { Books, Box, M, Plant, Vine } from "./Furniture";
import { Glow } from "./Zones";

type V3 = [number, number, number];

// Everything is placed in the About wall's local frame: wall at z = 0, +z into the room.
// The glass panel covers the right of the screen, so the scene sits left of centre.
export default function AboutWall() {
  return (
    <group>
      <GlowDoor x={-2.05} />
      <SparkleLight p={[-1.05, 2.65, 0.03]} />

      {/* three floating shelves, each with a warm light strip underneath */}
      <FloatShelf p={[-0.35, 2.45, 0]} w={1.15} />
      <FloatShelf p={[-0.35, 1.8, 0]} w={1.15} />
      <FloatShelf p={[-0.25, 1.15, 0]} w={1.25} />
      <Books from={-0.88} to={-0.42} y={2.475} z={0.13} seed={3} />
      <HangingPlant p={[-0.02, 2.475, 0.13]} />
      <Books from={-0.88} to={-0.5} y={1.825} z={0.13} seed={7} />
      <Astronaut p={[-0.25, 1.86, 0.2]} />
      <StarLamp p={[0.08, 1.825, 0.14]} s={0.09} />
      <StarLamp p={[-0.72, 1.175, 0.14]} s={0.1} />
      <BookStack p={[-0.15, 1.175, 0.13]} />
      <SaturnLamp p={[-0.15, 1.235, 0.13]} />

      <MoonPoster p={[0.62, 2.55, 0.03]} />
      <MottoPoster p={[0.62, 1.55, 0.03]} />

      <Plant p={[-1.3, 0, 0.45]} tall s={1.2} />

      {/* the cat's corner: fluffy round rug, plush bed, glowing star lamp */}
      <FluffyRug p={[-0.2, 0.006, 1.0]} r={0.85} />
      <PlushBed p={[-0.25, 0.01, 1.0]} />
      <FloorStar p={[0.6, 0, 0.75]} />
      <FloorRings p={[-0.2, 0.012, 1.0]} />
    </group>
  );
}

// ---------------------------------------------------------------------
const star4 = (outer: number, inner: number) => {
  // a soft four-point sparkle
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else {
      const pa = ((i - 0.5) / 8) * Math.PI * 2 + Math.PI / 2;
      s.quadraticCurveTo(Math.cos(pa) * inner * 0.55, Math.sin(pa) * inner * 0.55, x, y);
    }
  }
  const a0 = (7.5 / 8) * Math.PI * 2 + Math.PI / 2;
  s.quadraticCurveTo(Math.cos(a0) * inner * 0.55, Math.sin(a0) * inner * 0.55, 0, outer);
  return s;
};
const star5 = (outer: number, inner: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
};
export const STAR5 = new THREE.ExtrudeGeometry(star5(1, 0.48), { depth: 0.35, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 4 });
STAR5.center();
const glowMat = (c: string, i = 1.6) => new THREE.MeshStandardMaterial({ color: "#ffc45c", emissive: c, emissiveIntensity: i, roughness: 0.35, toneMapped: false });
const STAR_M = glowMat("#ff9a2a", 0.9);

function GlowDoor({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0.02]}>
      {/* LED strip framing the door */}
      <Box p={[-0.66, 1.2, 0.02]} s={[0.025, 2.4, 0.025]} m={M.ledWarm} />
      <Box p={[0.66, 1.2, 0.02]} s={[0.025, 2.4, 0.025]} m={M.ledWarm} />
      <Box p={[0, 2.41, 0.02]} s={[1.34, 0.025, 0.025]} m={M.ledWarm} />
      <Glow p={[-0.66, 1.4, 0.05]} s={1.6} opacity={0.2} />
      <Glow p={[0.66, 1.4, 0.05]} s={1.6} opacity={0.2} />
      <Box p={[0, 1.15, 0]} s={[1.2, 2.32, 0.06]} m={M.white} />
      <Box p={[0, 1.13, 0.04]} s={[1.04, 2.2, 0.05]} m={M.whiteGloss} />
      {/* raised panels */}
      <Box p={[0, 1.62, 0.075]} s={[0.78, 0.82, 0.025]} m={M.white} />
      <Box p={[0, 0.6, 0.075]} s={[0.78, 0.74, 0.025]} m={M.white} />
      {/* lever handle */}
      <mesh position={[0.4, 1.05, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={M.black}><cylinderGeometry args={[0.035, 0.035, 0.03, 32]} /></mesh>
      <mesh position={[0.34, 1.05, 0.14]} rotation={[0, 0, Math.PI / 2]} material={M.black}><capsuleGeometry args={[0.014, 0.11, 6, 16]} /></mesh>
    </group>
  );
}

function SparkleLight({ p }: { p: V3 }) {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(star4(0.15, 0.04), { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), []);
  return (
    <group position={p}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.whiteGloss}><cylinderGeometry args={[0.2, 0.2, 0.04, 64]} /></mesh>
      <mesh position={[0, 0, 0.022]}>
        <circleGeometry args={[0.18, 64]} />
        <meshStandardMaterial color="#a582f0" emissive="#8a5cf0" emissiveIntensity={0.7} />
      </mesh>
      <mesh geometry={geo} position={[0, 0, 0.03]}>
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <Glow p={[0, 0, 0.08]} s={1.0} color="#c9a8ff" opacity={0.35} />
    </group>
  );
}

function FloatShelf({ p, w }: { p: V3; w: number }) {
  return (
    <group position={p}>
      <Box p={[0, 0, 0.14]} s={[w, 0.05, 0.28]} m={M.white} />
      <Box p={[0, -0.03, 0.26]} s={[w - 0.08, 0.01, 0.012]} m={M.neon} />
      <Glow p={[0, -0.12, 0.08]} s={[0.9, 0.5, 1] as unknown as number} opacity={0.3} />
    </group>
  );
}

function BookStack({ p }: { p: V3 }) {
  const cols = ["#4b3a78", "#efe8f6", "#6d5a9a"];
  return (
    <group position={p}>
      {cols.map((c, i) => (
        <RoundedBox key={c} args={[0.3 - i * 0.03, 0.02, 0.2]} radius={0.006} smoothness={3} position={[0, 0.01 + i * 0.021, 0]} rotation={[0, i * 0.12 - 0.1, 0]}>
          <meshStandardMaterial color={c} roughness={0.6} />
        </RoundedBox>
      ))}
    </group>
  );
}

function SaturnLamp({ p }: { p: V3 }) {
  const ring = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ring.current) ring.current.rotation.y = clock.elapsedTime * 0.3; });
  return (
    <group position={p}>
      <mesh position={[0, 0.02, 0]} material={M.gold}><cylinderGeometry args={[0.035, 0.05, 0.03, 32]} /></mesh>
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[0.1, 48, 32]} />
        <meshPhysicalMaterial color="#fff6ea" emissive="#ffd7a6" emissiveIntensity={1.3} roughness={0.15} clearcoat={1} />
      </mesh>
      <group ref={ring} position={[0, 0.14, 0]}>
        <mesh rotation={[Math.PI / 2 - 0.35, 0, 0.2]} material={M.gold}><torusGeometry args={[0.16, 0.006, 12, 80]} /></mesh>
      </group>
      <Glow p={[0, 0.14, 0.05]} s={0.7} color="#ffd29a" opacity={0.6} />
    </group>
  );
}

function StarLamp({ p, s }: { p: V3; s: number }) {
  return (
    <group position={p}>
      <mesh geometry={STAR5} material={STAR_M} scale={s} position={[0, s * 1.05, 0]} />
      <Glow p={[0, s, 0.03]} s={s * 7} color="#ffd38a" opacity={0.55} />
    </group>
  );
}

function Astronaut({ p }: { p: V3 }) {
  const suit = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#f7f5fa", roughness: 0.45, clearcoat: 0.4 }), []);
  const visor = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1e1840", roughness: 0.05, metalness: 0.5, clearcoat: 1 }), []);
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) g.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.04; });
  // sitting on the shelf edge, legs dangling
  return (
    <group ref={g} position={p} scale={1.35}>
      <mesh position={[0, 0.09, 0]} material={suit}><capsuleGeometry args={[0.055, 0.06, 8, 24]} /></mesh>
      <RoundedBox args={[0.09, 0.1, 0.05]} radius={0.015} smoothness={3} position={[0, 0.1, -0.06]} material={suit} />
      <mesh position={[0, 0.22, 0]} material={suit}><sphereGeometry args={[0.07, 40, 28]} /></mesh>
      <mesh position={[0, 0.22, 0.035]} scale={[1, 0.8, 0.6]} material={visor}><sphereGeometry args={[0.052, 32, 24]} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 0.07, 0.1, 0.02]} rotation={[0.5, 0, sd * 0.4]} material={suit}><capsuleGeometry args={[0.02, 0.06, 6, 16]} /></mesh>
          <mesh position={[sd * 0.03, 0.03, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={suit}><capsuleGeometry args={[0.024, 0.05, 6, 16]} /></mesh>
          <mesh position={[sd * 0.03, -0.03, 0.085]} material={suit}><capsuleGeometry args={[0.024, 0.05, 6, 16]} /></mesh>
        </group>
      ))}
    </group>
  );
}

function HangingPlant({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <Plant p={[0, 0, 0]} s={0.9} />
      <Vine p={[0.08, 0.05, 0.08]} len={1.4} />
      <Vine p={[-0.07, 0.05, 0.1]} len={0.9} />
      <Vine p={[0.02, 0.05, 0.12]} len={1.9} />
    </group>
  );
}

function Frame({ p, w, h, map }: { p: V3; w: number; h: number; map: THREE.Texture }) {
  return (
    <group position={p}>
      <RoundedBox args={[w + 0.07, h + 0.07, 0.035]} radius={0.01} smoothness={3} material={M.black} />
      <mesh position={[0, 0, 0.019]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={map} roughness={0.5} />
      </mesh>
    </group>
  );
}

function MoonPoster({ p }: { p: V3 }) {
  const tex = useCanvasTexture(360, 480, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, "#2d1f5c");
    grd.addColorStop(0.6, "#5a43a0");
    grd.addColorStop(1, "#9a83d6");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 53) % (h * 0.6), 1 + (i % 3), 0, Math.PI * 2); g.fill(); }
    // crescent
    const mc = document.createElement("canvas");
    mc.width = mc.height = 200;
    const m = mc.getContext("2d")!;
    m.fillStyle = "#fff4d8";
    m.beginPath(); m.arc(100, 100, 70, 0, Math.PI * 2); m.fill();
    m.globalCompositeOperation = "destination-out";
    m.beginPath(); m.arc(128, 82, 62, 0, Math.PI * 2); m.fill();
    g.shadowColor = "rgba(255,236,190,0.95)";
    g.shadowBlur = 28;
    g.drawImage(mc, w * 0.48 - 100, h * 0.36 - 100);
    g.shadowBlur = 0;
    // clouds
    const cloud = (cx: number, cy: number, s: number, c: string) => {
      g.fillStyle = c;
      [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.25, 0.75], [-0.4, -0.35, 0.65], [0.45, -0.3, 0.6]].forEach(([dx, dy, r]) => {
        g.beginPath(); g.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); g.fill();
      });
    };
    cloud(w * 0.3, h * 0.82, 60, "rgba(196,176,240,0.9)");
    cloud(w * 0.75, h * 0.9, 70, "rgba(220,205,250,0.95)");
    cloud(w * 0.5, h * 1.0, 80, "#e9defc");
  });
  return <Frame p={p} w={0.6} h={0.8} map={tex} />;
}

function MottoPoster({ p }: { p: V3 }) {
  // a generic decorative print, not a credential
  const tex = useCanvasTexture(360, 480, (g, w, h) => {
    g.fillStyle = "#fbf8f4";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#3b2d55";
    g.textAlign = "center";
    g.font = `500 56px ${SERIF}`;
    ["Dream", "Code", "Create"].forEach((t, i) => g.fillText(t, w / 2, 130 + i * 78));
    g.fillStyle = "#6d4bc0";
    g.translate(w / 2, 400);
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 7 : 24;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  });
  return <Frame p={p} w={0.55} h={0.74} map={tex} />;
}

function FluffyRug({ p, r }: { p: V3; r: number }) {
  const tex = useCanvasTexture(512, 512, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0, "#cbbfd9");
    grd.addColorStop(0.85, "#c2b5d2");
    grd.addColorStop(0.97, "rgba(207,195,219,0.6)");
    grd.addColorStop(1, "rgba(207,195,219,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    // fur: thousands of short soft strokes
    for (let i = 0; i < 9000; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * w * 0.47;
      const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d;
      g.strokeStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(140,120,160,0.16)";
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 6, y + (Math.random() - 0.5) * 6); g.stroke();
    }
  });
  return (
    <group position={p}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[r, 64]} />
        <meshStandardMaterial map={tex} transparent roughness={1} />
      </mesh>
      {/* a soft raised edge so it reads as thick pile */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[1, 1, 0.5]}>
        <torusGeometry args={[r - 0.04, 0.03, 10, 96]} />
        <meshStandardMaterial color="#c6b9d6" roughness={1} />
      </mesh>
    </group>
  );
}

/** Tufted round cushion: a torus pushed in and out around its ring. */
function PlushBed({ p }: { p: V3 }) {
  const ringGeo = useMemo(() => {
    const g = new THREE.TorusGeometry(0.36, 0.14, 24, 120);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const a = Math.atan2(v.y, v.x);
      const puff = 1 + Math.cos(a * 12) * 0.06;
      pos.setXYZ(i, v.x * (0.94 + 0.06 * puff), v.y * (0.94 + 0.06 * puff), v.z * puff);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const fabric = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b7a3dc", roughness: 0.85 }), []);
  const fur = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4f1ee", roughness: 1 }), []);
  const grey = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f6876", roughness: 1 }), []);
  const body = useRef<THREE.Mesh>(null);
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
    const t = clock.elapsedTime;
    if (!reducedMotion && body.current) body.current.scale.y = 0.13 * (1 + Math.sin(t * 1.6) * 0.035); // slow breathing
    if (reducedMotion) return;
    if (tail.current) tail.current.rotation.y = Math.sin(t * 0.35) * 0.045;
    if (sleepMarks.current) {
      sleepMarks.current.position.y = 0.66 + Math.sin(t * 0.8) * 0.025;
      sleepMarks.current.rotation.z = Math.sin(t * 0.55) * 0.025;
    }
  });
  return (
    <group position={p}>
      <mesh geometry={ringGeo} material={fabric} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} scale={[1, 1, 0.75]} />
      <mesh position={[0, 0.06, 0]} scale={[0.36, 0.06, 0.36]} material={fabric}><sphereGeometry args={[1, 48, 24]} /></mesh>
      {/* the sleeping cat, curled up */}
      <group position={[0, 0.17, 0]} rotation={[0, 0.5, 0]}>
        <mesh ref={body} scale={[0.22, 0.13, 0.29]} material={fur}><sphereGeometry args={[1, 48, 32]} /></mesh>
        <mesh position={[0.02, 0.07, -0.06]} scale={[0.17, 0.065, 0.17]} material={grey}><sphereGeometry args={[1, 40, 24]} /></mesh>
        <mesh position={[-0.03, 0.03, 0.24]} scale={[0.11, 0.09, 0.1]} material={fur}><sphereGeometry args={[1, 40, 28]} /></mesh>
        <mesh position={[-0.01, 0.07, 0.22]} scale={[0.08, 0.05, 0.06]} material={grey}><sphereGeometry args={[1, 32, 20]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.055 - 0.03, 0.105, 0.24]} rotation={[0.2, 0, -s * 0.35]} material={grey}><coneGeometry args={[0.028, 0.06, 24]} /></mesh>
        ))}
        {/* closed eyes */}
        {[-1, 1].map((s) => (
          <mesh key={"e" + s} position={[s * 0.04 - 0.03, 0.04, 0.33]} rotation={[0, 0, Math.PI]} material={M.black}><torusGeometry args={[0.014, 0.003, 6, 16, Math.PI]} /></mesh>
        ))}
        <group ref={tail} position={[0.12, -0.04, -0.15]}>
          <mesh castShadow>
            <tubeGeometry args={[tailPath, 28, 0.03, 10, false]} />
            <meshStandardMaterial color="#6f6876" roughness={0.95} />
          </mesh>
          <mesh position={[0.18, 0.105, 0.2]} material={grey} castShadow><sphereGeometry args={[0.034, 16, 12]} /></mesh>
        </group>
      </group>
      <Billboard position={[0, 0, 0]}>
        <group ref={sleepMarks} position={[0.18, 0.66, 0.42]}>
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

const STAR_GLOW = glowMat("#ff9a2a", 0.9);
function FloorStar({ p }: { p: V3 }) {
  const m = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (m.current) (m.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + Math.sin(clock.elapsedTime * 1.3) * 0.2;
  });
  return (
    <group position={p}>
      <Box p={[0, 0.06, 0]} s={[0.3, 0.12, 0.2]} m={M.whiteGloss} />
      <mesh ref={m} geometry={STAR5} material={STAR_GLOW} scale={0.2} position={[0, 0.34, 0]} />
      <Glow p={[0, 0.34, 0.06]} s={1.4} color="#ffd38a" opacity={0.6} />
    </group>
  );
}

function FloorRings({ p }: { p: V3 }) {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe2bf", transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), []);
  return (
    <group position={p} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh material={mat}><ringGeometry args={[1.1, 1.12, 128]} /></mesh>
      <mesh material={mat} scale={[1.25, 1, 1]} position={[0.4, -0.3, 0]}><ringGeometry args={[1.85, 1.87, 128]} /></mesh>
    </group>
  );
}

