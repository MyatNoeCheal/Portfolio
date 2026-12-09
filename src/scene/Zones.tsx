import { Billboard, RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { certificates } from "../data/certificates";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import type { Certificate, Project } from "../data/types";
import type { AreaId } from "./areas";
import { FONT, MONO, roundRect, SERIF, useCanvasTexture, wrap } from "./canvasTex";
import { Box, M } from "./Furniture";

type V3 = [number, number, number];
const isReal = (s?: string) => !!s && !s.trim().toUpperCase().startsWith("TODO");

export const P = {
  deep: "#3a2468",
  purple: "#5b3d9e",
  violet: "#7a55c9",
  lav: "#b9a4e8",
  mist: "#efe8fb",
  ink: "#3b2d55",
  muted: "#7a6f8f",
  gold: "#e8b86a",
};

export interface SceneApi {
  go: (id: AreaId) => void;
  openProject: (id: string) => void;
  openCert: (id: string) => void;
}
export const SceneCtx = createContext<SceneApi>(null!);

/** Hoverable/clickable group: lifts slightly; ignores drags. */
export function Hot({ children, onClick, lift = [0, 0, 0.035] }: { children: ReactNode; onClick: () => void; lift?: V3 }) {
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    if (!g.current) return;
    const ease = 1 - Math.exp(-dt * 5.5);
    g.current.position.lerp(v.set(...(hover ? lift : ([0, 0, 0] as V3))), ease);
    g.current.scale.lerp(v.setScalar(hover ? 1.014 : 1), ease);
    g.current.rotation.x += ((hover ? -0.018 : 0) - g.current.rotation.x) * ease;
    g.current.rotation.y += ((hover ? 0.025 : 0) - g.current.rotation.y) * ease;
  });
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  return (
    <group
      ref={g}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
      onClick={(e: ThreeEvent<MouseEvent>) => { if (e.delta > 6) return; e.stopPropagation(); onClick(); }}
    >
      {children}
    </group>
  );
}

// ---------------------------------------------------------------------
// Cheap glow: an additive radial sprite instead of a bloom pass
// ---------------------------------------------------------------------
let glowTex: THREE.Texture | null = null;
function getGlowTex() {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.45)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}
export function Glow({ p, s = 1, color = "#ffd9b0", opacity = 0.6 }: { p: V3; s?: number; color?: string; opacity?: number }) {
  return (
    <Billboard position={p}>
      <mesh scale={s} renderOrder={5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={getGlowTex()} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}

/** A frosted glass tile with a glowing border, drawn once to a canvas. */
function glassTile(g: CanvasRenderingContext2D, w: number, h: number) {
  roundRect(g, 10, 10, w - 20, h - 20, 34);
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "rgba(255,255,255,0.82)");
  bg.addColorStop(1, "rgba(240,232,252,0.7)");
  g.fillStyle = bg;
  g.shadowColor = "rgba(255,214,170,0.9)";
  g.shadowBlur = 18;
  g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 4;
  g.strokeStyle = "rgba(255,255,255,0.95)";
  g.stroke();
}

// ---------------------------------------------------------------------
// Home wall: script slogan + Develop / Analyze / Secure / Innovate tiles
// ---------------------------------------------------------------------
type IconKind = "code" | "bars" | "shield" | "laptop";
function drawIcon(g: CanvasRenderingContext2D, kind: IconKind, cx: number, cy: number, s: number) {
  const grd = g.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
  grd.addColorStop(0, P.violet);
  grd.addColorStop(1, P.deep);
  g.fillStyle = grd;
  g.strokeStyle = grd;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (kind === "code") {
    g.font = `800 ${s * 1.2}px ${SERIF}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("</>", cx, cy);
  } else if (kind === "bars") {
    const bw = s * 0.42;
    [0.45, 0.75, 1.1].forEach((hh, i) => {
      roundRect(g, cx - s * 0.75 + i * (bw + s * 0.12), cy + s * 0.6 - hh * s, bw, hh * s, 6);
      g.fill();
    });
  } else if (kind === "shield") {
    g.beginPath();
    g.moveTo(cx, cy - s * 0.85);
    g.quadraticCurveTo(cx + s * 0.5, cy - s * 0.55, cx + s * 0.75, cy - s * 0.6);
    g.quadraticCurveTo(cx + s * 0.8, cy + s * 0.35, cx, cy + s * 0.9);
    g.quadraticCurveTo(cx - s * 0.8, cy + s * 0.35, cx - s * 0.75, cy - s * 0.6);
    g.quadraticCurveTo(cx - s * 0.5, cy - s * 0.55, cx, cy - s * 0.85);
    g.fill();
    g.fillStyle = "#fff";
    roundRect(g, cx - s * 0.25, cy - s * 0.05, s * 0.5, s * 0.4, 5);
    g.fill();
    g.lineWidth = s * 0.09;
    g.strokeStyle = "#fff";
    g.beginPath();
    g.arc(cx, cy - s * 0.08, s * 0.16, Math.PI, 0);
    g.stroke();
  } else {
    g.lineWidth = s * 0.12;
    roundRect(g, cx - s * 0.62, cy - s * 0.55, s * 1.24, s * 0.82, 8);
    g.stroke();
    g.beginPath();
    g.moveTo(cx - s * 0.9, cy + s * 0.48);
    g.lineTo(cx + s * 0.9, cy + s * 0.48);
    g.stroke();
  }
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
}

function ValueTile({ p, kind, label, delay }: { p: V3; kind: IconKind; label: string; delay: number }) {
  const tex = useCanvasTexture(300, 360, (g, w, h) => {
    glassTile(g, w, h);
    g.beginPath();
    g.arc(w / 2, 150, 78, 0, Math.PI * 2);
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.fill();
    drawIcon(g, kind, w / 2, 150, 56);
    g.textAlign = "center";
    g.font = `700 40px ${FONT}`;
    g.fillStyle = P.ink;
    g.fillText(label, w / 2, 300);
  });
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.z = p[2] + Math.sin(clock.elapsedTime * 1.1 + delay) * 0.025;
  });
  return (
    <group ref={ref} position={p}>
      <mesh>
        <planeGeometry args={[0.72, 0.86]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export function HomeWall() {
  const script = useCanvasTexture(1400, 300, (g, w, h) => {
    g.textAlign = "center";
    g.font = `600 130px "Dancing Script", cursive`;
    g.shadowColor = "rgba(160,120,255,0.9)";
    g.shadowBlur = 26;
    g.fillStyle = "#ffffff";
    g.fillText("Build. Analyze. Innovate.", w / 2, 160);
    g.shadowBlur = 12;
    g.fillStyle = "#f6f0ff";
    g.fillText("Build. Analyze. Innovate.", w / 2, 160);
    g.shadowBlur = 16;
    g.strokeStyle = "#ffffff";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(w * 0.45, 230);
    g.bezierCurveTo(w * 0.6, 200, w * 0.72, 205, w * 0.8, 190);
    g.stroke();
  });
  const tiles: { kind: IconKind; label: string }[] = [
    { kind: "code", label: "Develop" },
    { kind: "bars", label: "Analyze" },
    { kind: "shield", label: "Secure" },
    { kind: "laptop", label: "Innovate" },
  ];
  return (
    <group>
      <mesh position={[0.9, 3.1, 0.03]}>
        <planeGeometry args={[3.2, 0.69]} />
        <meshBasicMaterial map={script} transparent toneMapped={false} />
      </mesh>
      {tiles.map((t, i) => (
        <ValueTile key={t.kind} p={[-0.45 + i * 0.85, 2.15, 0.06]} kind={t.kind} label={t.label} delay={i} />
      ))}
      <Glow p={[0.85, 2.15, 0.02]} s={4.2} opacity={0.35} />
    </group>
  );
}

// ---------------------------------------------------------------------
// Projects: one project per monitor / tablet, extras float as holo cards.
// Coordinates are local to the desk wall (wall at z = 0, desk centred on x = 0).
// ---------------------------------------------------------------------
const SLOTS: { p: V3; r: V3; size: [number, number]; kind: "monitor" | "laptop" | "holo" }[] = [
  { p: [-0.75, 1.27, 0.38], r: [0, 0.14, 0], size: [1.3, 0.76], kind: "monitor" },
  { p: [0.65, 1.27, 0.38], r: [0, -0.14, 0], size: [1.3, 0.76], kind: "monitor" },
  { p: [1.4, 1.14, 0.68], r: [-0.28, -0.35, 0], size: [0.68, 0.44], kind: "laptop" },
  { p: [-2.05, 1.5, 0.7], r: [0, 0.35, 0], size: [0.8, 0.5], kind: "holo" },
  { p: [2.15, 1.6, 0.7], r: [0, -0.35, 0], size: [0.8, 0.5], kind: "holo" },
];

export function ProjectScreens() {
  const list = projects.filter((p) => p.visible).slice(0, SLOTS.length);
  const api = useContext(SceneCtx);
  return (
    <group>
      {list.map((p, i) => (
        <Hot key={p.id} onClick={() => api.openProject(p.id)} lift={[0, 0.03, 0.06]}>
          <Screen {...SLOTS[i]} />
        </Hot>
      ))}
    </group>
  );
}

function Screen({ p, r, size, kind }: { p: V3; r: V3; size: [number, number]; kind: "monitor" | "laptop" | "holo" }) {
  const [w, h] = size;
  const tex = useCanvasTexture(1024, Math.round((1024 * h) / w), drawCodeEditor, [kind]);
  if (kind === "holo") {
    return (
      <group position={p} rotation={r}>
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} transparent opacity={0.92} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }
  if (kind === "laptop") {
    return (
      <>
        <group position={p} rotation={r}>
          <RoundedBox args={[w + 0.05, h + 0.05, 0.035]} radius={0.015} material={M.black} castShadow receiveShadow />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[w, h]} />
            <meshPhysicalMaterial color="#ffffff" metalness={0.12} roughness={0.16} clearcoat={1} transparent opacity={0.055} depthWrite={false} />
          </mesh>
        </group>
        <group position={[p[0], 0.79, p[2] + 0.04]} rotation={[0, r[1], 0]}>
          <RoundedBox args={[w + 0.12, 0.035, 0.44]} radius={0.018} material={M.metal} castShadow receiveShadow />
          <RoundedBox position={[0, 0.021, -0.055]} args={[w - 0.12, 0.006, 0.25]} radius={0.008} material={M.slate} />
          {Array.from({ length: 4 }, (_, row) => Array.from({ length: 9 }, (_, col) => (
            <Box key={`${row}-${col}`} p={[-w * 0.37 + col * (w * 0.092), 0.027, -0.14 + row * 0.055]} s={[0.035, 0.006, 0.025]} m={M.lilac} cast={false} />
          )))}
          <RoundedBox position={[0, 0.023, 0.14]} args={[0.18, 0.006, 0.09]} radius={0.008} material={M.whiteGloss} />
        </group>
        <Box p={[p[0], 0.91, p[2] - 0.015]} s={[0.42, 0.025, 0.055]} m={M.metal} cast={false} />
      </>
    );
  }
  return (
    <group position={p} rotation={r}>
      <RoundedBox args={[w + 0.05, h + 0.05, 0.04]} radius={0.015} material={M.black} castShadow receiveShadow />
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.028]}>
        <planeGeometry args={[w, h]} />
        <meshPhysicalMaterial color="#ffffff" metalness={0.12} roughness={0.16} clearcoat={1} transparent opacity={0.055} depthWrite={false} />
      </mesh>
      <>
        <Box p={[0, -h / 2 - 0.12, -0.05]} s={[0.06, 0.26, 0.04]} m={M.metal} />
        <Box p={[0, -h / 2 - 0.25, -0.02]} s={[0.36, 0.015, 0.22]} m={M.metal} />
      </>
    </group>
  );
}

function drawProjectScreen(g: CanvasRenderingContext2D, w: number, h: number, p: Project) {
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#15122a");
  bg.addColorStop(1, "#2c2154");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w * 0.85, h * 0.1, 10, w * 0.85, h * 0.1, w * 0.6);
  glow.addColorStop(0, "rgba(140,100,230,0.45)");
  glow.addColorStop(1, "transparent");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,0.06)";
  g.fillRect(0, 0, w, 44);
  ["#ff6b81", "#ffd166", "#6ee7b7"].forEach((c, i) => { g.beginPath(); g.arc(28 + i * 26, 22, 8, 0, Math.PI * 2); g.fillStyle = c; g.fill(); });
  g.font = `500 20px ${MONO}`;
  g.fillStyle = "rgba(255,255,255,0.5)";
  g.fillText(`~/projects/${p.id}`, 120, 29);
  const pad = 48;
  let y = 44 + pad + 10;
  g.font = `500 22px ${MONO}`;
  g.fillStyle = P.lav;
  g.fillText(p.status.toUpperCase(), pad, y);
  y += 58;
  g.font = `700 ${h > 400 ? 60 : 50}px ${SERIF}`;
  g.fillStyle = "#ffffff";
  y = wrap(g, p.title, pad, y, w - pad * 2, h > 400 ? 66 : 56, 2);
  g.font = `400 28px ${FONT}`;
  g.fillStyle = "rgba(236,228,255,0.8)";
  y = wrap(g, isReal(p.tagline) ? p.tagline : "Details coming soon", pad, y + 6, w - pad * 2, 38, 2);
  let x = pad;
  y += 20;
  g.font = `500 21px ${MONO}`;
  for (const t of p.tech.slice(0, 6)) {
    const tw = g.measureText(t).width + 28;
    if (x + tw > w - pad) { x = pad; y += 46; if (y > h - 70) break; }
    roundRect(g, x, y - 26, tw, 38, 10);
    g.fillStyle = "rgba(185,164,232,0.22)";
    g.fill();
    g.fillStyle = "#efe9ff";
    g.fillText(t, x + 14, y);
    x += tw + 10;
  }
  g.font = `600 22px ${FONT}`;
  g.fillStyle = P.lav;
  g.textAlign = "right";
  g.fillText("Click to open →", w - pad, h - 26);
  g.textAlign = "left";
}

function drawCodeEditor(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#11101c"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#201c31"; g.fillRect(0, 0, w, 42);
  g.fillStyle = "#e8e0ff"; g.font = `500 20px ${MONO}`; g.fillText("main.ts", 24, 27);
  g.fillStyle = "#aa9bd0"; g.fillText("TypeScript", w - 150, 27);
  const lines = [
    [["import ", "#c792ea"], ["{ createApp }", "#f2e9ff"], [" from ", "#c792ea"], ["\"./core\"", "#b7e3a1"], [";", "#f2e9ff"]],
    [["import ", "#c792ea"], ["{ scanEvents }", "#f2e9ff"], [" from ", "#c792ea"], ["\"./engine\"", "#b7e3a1"], [";", "#f2e9ff"]],
    [],
    [["const ", "#c792ea"], ["app", "#9cdcfe"], [" = ", "#f2e9ff"], ["createApp", "#dcdcaa"], ["({", "#f2e9ff"]],
    [["  mode: ", "#9cdcfe"], ["\"production\"", "#b7e3a1"], [",", "#f2e9ff"]],
    [["  retries: ", "#9cdcfe"], ["3", "#b5cea8"], [",", "#f2e9ff"]],
    [["});", "#f2e9ff"]],
    [],
    [["export async function ", "#c792ea"], ["run", "#dcdcaa"], ["() {", "#f2e9ff"]],
    [["  const ", "#c792ea"], ["events", "#9cdcfe"], [" = await ", "#f2e9ff"], ["scanEvents", "#dcdcaa"], ["();", "#f2e9ff"]],
    [["  return ", "#c792ea"], ["events.filter", "#dcdcaa"], ["(isRelevant);", "#f2e9ff"]],
    [["}", "#f2e9ff"]],
    [],
    [["function ", "#c792ea"], ["isRelevant", "#dcdcaa"], ["(event) {", "#f2e9ff"]],
    [["  return ", "#c792ea"], ["event.score", "#9cdcfe"], [" >= ", "#f2e9ff"], ["0.75", "#b5cea8"], [";", "#f2e9ff"]],
    [["}", "#f2e9ff"]],
    [],
    [["app.on(\"event\", ", "#f2e9ff"], ["run", "#dcdcaa"], [");", "#f2e9ff"]],
  ];
  const fontSize = Math.max(17, Math.min(23, h * 0.034));
  const lineHeight = Math.min(fontSize * 1.48, (h - 76) / lines.length);
  let y = 42 + fontSize * 1.8;
  lines.forEach((parts, i) => {
    g.font = `400 ${fontSize}px ${MONO}`;
    g.fillStyle = "#625d72"; g.fillText(String(i + 1).padStart(2, "0"), 22, y);
    let x = 66;
    for (const [value, color] of parts) {
      g.fillStyle = color; g.fillText(value, x, y); x += g.measureText(value).width;
    }
    y += lineHeight;
  });
  g.fillStyle = "#8f83ac"; g.fillRect(0, h - 5, w * 0.68, 5);
  g.fillStyle = "#aaa0c4"; g.font = `400 14px ${MONO}`; g.fillText("TypeScript  ·  UTF-8", 18, h - 12);
}

// ---------------------------------------------------------------------
// Certificates: frames from the data (placeholders while empty) + an award rosette
// ---------------------------------------------------------------------
export function CertificateWall() {
  const api = useContext(SceneCtx);
  const list = [...certificates].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const n = list.length || 2;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const cert = list[i] as Certificate | undefined;
        const x = -1.9 + i * 1.25 - (n > 2 ? 0 : 0);
        return (
          <Hot key={i} onClick={() => (cert ? api.openCert(cert.id) : api.go("certificates"))} lift={[0, 0.02, 0.1]}>
            <CertFrame p={[x, 1.75 + (i % 2) * 0.12, 0.05]} cert={cert} seed={i} />
          </Hot>
        );
      })}
      <AwardPedestal p={[0.45, 0, 1.0]} />
    </group>
  );
}

export function CertFrame({ p, cert, seed }: { p: V3; cert?: Certificate; seed: number }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!cert?.image) return;
    const im = new Image();
    im.onload = () => setImg(im);
    im.src = cert.image;
  }, [cert?.image]);
  const tex = useCanvasTexture(720, 512, (g, w, h) => {
    g.fillStyle = "#fffdfa";
    g.fillRect(0, 0, w, h);
    if (img) {
      const s = Math.max(w / img.width, h / img.height);
      g.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
      return;
    }
    g.strokeStyle = "#d9c7a0";
    g.lineWidth = 4;
    g.strokeRect(24, 24, w - 48, h - 48);
    g.strokeStyle = "#efe4cc";
    g.strokeRect(38, 38, w - 76, h - 76);
    const cx = w / 2, cy = cert ? 120 : h / 2 - 34;
    g.fillStyle = "#ead9b0";
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 12, 0, Math.PI * 2); g.fill();
    }
    g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2); g.fillStyle = P.gold; g.fill();
    g.textAlign = "center";
    if (cert) {
      g.font = `500 20px ${MONO}`;
      g.fillStyle = P.violet;
      g.fillText(cert.category.toUpperCase(), w / 2, 205);
      g.font = `700 38px ${SERIF}`;
      g.fillStyle = P.ink;
      const y = wrap(g, cert.title, w / 2, 260, w - 120, 46, 2);
      g.font = `400 24px ${FONT}`;
      g.fillStyle = P.muted;
      g.fillText(`${cert.issuer} · ${cert.date.slice(0, 7)}`, w / 2, y + 14);
    } else {
      // an empty, elegant placeholder: nothing here claims an award
      g.font = `600 44px ${SERIF}`;
      g.fillStyle = "#5c5070";
      g.fillText("Certificate", w / 2, h / 2 + 66);
      g.font = `italic 400 24px ${FONT}`;
      g.fillStyle = "#9a8fb0";
      g.fillText("coming soon", w / 2, h / 2 + 104);
      g.strokeStyle = "#e3d6bb";
      g.lineWidth = 2;
      [[w * 0.2, w * 0.4], [w * 0.6, w * 0.8]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, h - 92); g.lineTo(b, h - 92); g.stroke(); });
    }
  }, [cert?.id, img]);
  return (
    <group position={p} rotation={[0, 0, (seed % 2 ? -1 : 1) * 0.01]}>
      <RoundedBox args={[1.12, 0.84, 0.06]} radius={0.018} smoothness={4} material={M.wood} />
      <RoundedBox args={[1.0, 0.72, 0.02]} radius={0.006} smoothness={3} position={[0, 0, 0.026]} material={M.white} />
      <mesh position={[0, 0, 0.038]}>
        <planeGeometry args={[0.92, 0.64]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Gold rosette medal on a white pedestal — decor, not a claimed award. */
function AwardPedestal({ p }: { p: V3 }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.35;
  });
  return (
    <group position={p}>
      <mesh position={[0, 0.45, 0]} material={M.white}><cylinderGeometry args={[0.32, 0.36, 0.9, 64]} /></mesh>
      <mesh position={[0, 0.91, 0]} material={M.whiteGloss}><cylinderGeometry args={[0.36, 0.36, 0.03, 64]} /></mesh>
      <group ref={ref} position={[0, 1.35, 0]}>
        {Array.from({ length: 14 }, (_, k) => {
          const a = (k / 14) * Math.PI * 2;
          return (
            <mesh key={k} position={[Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0]} material={M.gold}>
              <sphereGeometry args={[0.06, 24, 20]} />
            </mesh>
          );
        })}
        <mesh material={M.gold}><cylinderGeometry args={[0.17, 0.17, 0.05, 64]} /></mesh>
        <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={M.goldDeep}><cylinderGeometry args={[0.11, 0.11, 0.02, 5]} /></mesh>
        <Box p={[-0.07, -0.3, 0]} s={[0.07, 0.3, 0.02]} r={[0, 0, 0.25]} m={M.purpleRibbon} cast={false} />
        <Box p={[0.07, -0.3, 0]} s={[0.07, 0.3, 0.02]} r={[0, 0, -0.25]} m={M.purpleRibbon} cast={false} />
      </group>
      <Glow p={[0, 1.35, 0]} s={1.2} color="#ffd38a" opacity={0.55} />
    </group>
  );
}

// ---------------------------------------------------------------------
// Skills: holographic platform with glass tiles spiralling above it
// ---------------------------------------------------------------------
export function SkillsHolo({ p }: { p: V3 }) {
  const api = useContext(SceneCtx);
  const flat = useMemo(() => skills.filter((g) => g.group !== "Soft Skills").flatMap((g) => g.items.map((s) => s.name)).slice(0, 24), []);
  const orbit = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, dt) => {
    if (orbit.current) orbit.current.rotation.y += dt * 0.045;
    if (ring1.current) ring1.current.rotation.z = clock.elapsedTime * 0.12;
  });
  return (
    <group position={p}>
      <mesh position={[0, 0.12, 0]} material={M.white}><cylinderGeometry args={[0.95, 1.05, 0.24, 48]} /></mesh>
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.9, 48]} />
        <meshBasicMaterial color="#c7b3ff" transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <mesh ref={ring1} position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.35, 0.42, 6, 1]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.85, 0.6, 2.0, 40, 1, true]} />
        <meshBasicMaterial color="#b9a4ff" transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Glow p={[0, 0.35, 0]} s={2.4} color="#b9a4ff" opacity={0.5} />
      <group ref={orbit} position={[0, 0.5, 0]}>
        {flat.map((name, i) => {
          const a = i * 0.75;
          const r = 0.75 + (i % 3) * 0.12;
          return <SkillTile key={name} p={[Math.cos(a) * r, 0.2 + i * 0.075, Math.sin(a) * r]} name={name} phase={i} onClick={() => api.go("skills")} />;
        })}
      </group>
    </group>
  );
}

function SkillTile({ p, name, phase, onClick }: { p: V3; name: string; phase: number; onClick: () => void }) {
  const abbr = name.replace(/[^A-Za-z+#]/g, "").slice(0, 2);
  const tex = useCanvasTexture(256, 256, (g, w) => {
    glassTile(g, w, w);
    g.textAlign = "center";
    const grd = g.createLinearGradient(0, 60, 0, 160);
    grd.addColorStop(0, P.violet);
    grd.addColorStop(1, P.deep);
    g.fillStyle = grd;
    g.font = `800 86px ${SERIF}`;
    g.fillText(abbr, w / 2, 138);
    g.font = `600 ${name.length > 12 ? 20 : 25}px ${FONT}`;
    g.fillStyle = P.ink;
    g.fillText(name.length > 18 ? name.slice(0, 17) + "…" : name, w / 2, 200);
  });
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = p[1] + Math.sin(clock.elapsedTime * 0.65 + phase) * 0.012;
  });
  return (
    <group ref={ref} position={p}>
      <Billboard>
        <mesh onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onClick(); }}>
          <planeGeometry args={[0.3, 0.3]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} />
        </mesh>
      </Billboard>
    </group>
  );
}

// ---------------------------------------------------------------------
// Events: a glowing crystal star on a pedestal (decor)
// ---------------------------------------------------------------------
export function CrystalStar({ p }: { p: V3 }) {
  const star = useRef<THREE.Mesh>(null);
  const orbitA = useRef<THREE.Group>(null);
  const orbitB = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.11 : 0.26;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  }, []);
  const marble = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f8f5f2"; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 12; i++) {
      const x = i * 53 - 40;
      g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + 80, 60, x - 55, 150, x + 32, 256);
      g.strokeStyle = i % 3 === 0 ? "rgba(177,157,174,.42)" : "rgba(185,177,181,.25)";
      g.lineWidth = i % 3 === 0 ? 3 : 1.5; g.stroke();
      g.beginPath(); g.moveTo(x + 28, 94); g.lineTo(x + 68, 112); g.lineTo(x + 83, 143);
      g.strokeStyle = "rgba(177,157,174,.2)"; g.lineWidth = 1; g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  useFrame(({ clock }) => {
    if (orbitA.current) orbitA.current.rotation.y = clock.elapsedTime * 0.055;
    if (orbitB.current) orbitB.current.rotation.y = -clock.elapsedTime * 0.04;
    if (star.current) {
      star.current.rotation.y = clock.elapsedTime * 0.14;
      star.current.position.y = 1.45 + Math.sin(clock.elapsedTime * 0.65) * 0.012;
    }
  });
  return (
    <group position={p}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.34, 0.38, 0.9, 64]} />
        <meshStandardMaterial map={marble} roughness={0.32} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.91, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.03, 64]} />
        <meshStandardMaterial map={marble} roughness={0.28} metalness={0.02} />
      </mesh>
      {[0.2, 0.68].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.008, 8, 96]} />
          <meshBasicMaterial color="#ffe5bd" transparent opacity={0.9} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.68, 0.012, 8, 128]} />
        <meshBasicMaterial color="#fff0d9" transparent opacity={0.88} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.75, 64, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.18} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.0, 0]} material={M.gold}><cylinderGeometry args={[0.17, 0.2, 0.12, 48]} /></mesh>
      <mesh position={[0, 1.12, 0]} material={M.gold}><cylinderGeometry args={[0.045, 0.055, 0.16, 32]} /></mesh>
      <mesh position={[0, 1.04, 0.16]}>
        <boxGeometry args={[0.3, 0.07, 0.025]} />
        <meshStandardMaterial color="#392747" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.04, 0.176]}>
        <boxGeometry args={[0.22, 0.008, 0.003]} />
        <meshBasicMaterial color="#e8b86a" toneMapped={false} />
      </mesh>
      <group position={[0, 1.45, 0]} ref={orbitA} rotation={[1.12, 0, -0.2]}>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[0.78, 0.009, 8, 128]} />
          <meshBasicMaterial color="#fff4df" transparent opacity={0.96} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.8, 0.025, 8, 128]} />
          <meshBasicMaterial color="#ffd49b" transparent opacity={0.2} toneMapped={false} />
        </mesh>
      </group>
      <group position={[0, 1.45, 0]} ref={orbitB} rotation={[1.32, 0, 0.36]}>
        <mesh>
          <torusGeometry args={[0.9, 0.007, 8, 128]} />
          <meshBasicMaterial color="#fff8ec" transparent opacity={0.82} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={star} geometry={geo} material={M.gold} position={[0, 1.45, -0.035]} />
      <Glow p={[0, 1.45, 0]} s={1.6} color="#ffd38a" opacity={0.68} />
    </group>
  );
}
