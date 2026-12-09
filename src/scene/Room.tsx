import { MeshReflectorMaterial } from "@react-three/drei";
import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { APOTHEM, AREAS, STEP, WALL_W } from "./areas";
import { Books, Box, CatBed, Chair, Desk, M, Mug, Plant, Shelves, Vine } from "./Furniture";
import AboutWall from "./AboutWall";
import SkillsWall from "./SkillsWall";
import CertificatesWall from "./CertificatesWall";
import { CertificateWall, CrystalStar, Glow, HomeWall, ProjectScreens } from "./Zones";

type V3 = [number, number, number];
const H = 4.2;

/** Direction from the room centre toward wall i (θ = i·STEP, clockwise from −z). */
export const dirAt = (theta: number) => new THREE.Vector3(Math.sin(theta), 0, -Math.cos(theta));

/** Places children in a wall's local frame: wall surface at z = 0, +z into the room, +x to the right. */
function OnWall({ i, children }: { i: number; children: ReactNode }) {
  const t = i * STEP;
  const d = dirAt(t);
  return (
    <group position={[d.x * APOTHEM, 0, d.z * APOTHEM]} rotation={[0, -t, 0]}>
      {children}
    </group>
  );
}

/** Desk/shelves/chair were modelled around x = −2.4 on a wall at z = −5; this re-centres them. */
function FromOldWall({ x = 0, children }: { x?: number; children: ReactNode }) {
  return <group position={[x + 2.4, 0, 5]}>{children}</group>;
}

export default function Room() {
  const idx = (id: string) => AREAS.findIndex((a) => a.id === id);
  return (
    <group>
      <FloorCeiling />
      {AREAS.map((a, i) => (
        <OnWall key={a.id} i={i}>
          {a.id === "contact" ? <WindowWall /> : <Wall />}
          {/* warm cove light along the top of every wall */}
          <Box p={[0, H - 0.1, 0.06]} s={[WALL_W - 0.2, 0.03, 0.04]} m={M.neon} cast={false} />
          <Box p={[0, 0.06, 0.02]} s={[WALL_W, 0.12, 0.04]} m={M.white} />
        </OnWall>
      ))}

      {/* glowing light strips in each corner */}
      {AREAS.map((_, i) => {
        const t = (i + 0.5) * STEP;
        const R = APOTHEM / Math.cos(Math.PI / AREAS.length) - 0.12;
        const d = dirAt(t);
        return (
          <group key={"c" + i} position={[d.x * R, 0, d.z * R]}>
            <Box p={[0, H / 2, 0]} s={[0.035, H - 0.2, 0.035]} m={M.ledWarm} />
            <Glow p={[0, H / 2, 0]} s={1.2} color="#ffd9b8" opacity={0.25} />
            <FloorGlow p={[-d.x * 0.3, 0.012, -d.z * 0.3]} w={1.4} d={1.4} opacity={0.35} />
          </group>
        );
      })}

      {/* 0 · Home — slogan, value tiles, bench with the cat */}
      <OnWall i={idx("home")}>
        <HomeWall />
        <Bench x={0.9} />
        <CatBed p={[0.55, 0.78, 0.4]} />
        <OrbLamp p={[1.6, 0.78, 0.35]} />
        <Books from={-0.3} to={0.15} y={0.78} z={0.3} seed={3} />
        <Plant p={[2.5, 0, 0.55]} tall s={1.0} />
        {/* wall shelves with books, plants and a vine */}
        {[1.45, 2.1, 2.75].map((y, k) => (
          <group key={y}>
            <Box p={[-1.95, y, 0.15]} s={[1.3, 0.045, 0.3]} m={M.white} />
            <Box p={[-1.95, y - 0.03, 0.31]} s={[1.24, 0.012, 0.012]} m={M.neon} />
          </group>
        ))}
        <Books from={-2.55} to={-1.95} y={1.475} z={0.14} seed={2} />
        <Books from={-1.7} to={-1.35} y={2.125} z={0.14} seed={6} />
        <Books from={-2.55} to={-2.15} y={2.775} z={0.14} seed={9} />
        <Plant p={[-1.6, 1.475, 0.15]} s={0.85} />
        <Plant p={[-2.3, 2.125, 0.15]} s={0.75} />
        <Plant p={[-1.6, 2.775, 0.15]} s={0.7} />
        <Vine p={[-1.4, 2.75, 0.26]} len={1.2} />
        <Plant p={[-2.45, 0, 0.6]} tall s={1.25} />
        <Rug p={[0.6, 0.008, 1.7]} w={3.2} d={1.7} />
      </OnWall>

      {/* 1 · About — door, sparkle light, floating shelves, posters, the cat's corner */}
      <OnWall i={idx("about")}>
        <AboutWall />
        <Plant p={[2.45, 0, 0.5]} tall s={1.15} />
      </OnWall>

      {/* 2 · Skills — chrome projector with floating glass skill cubes */}
      <OnWall i={idx("skills")}>
        <SkillsWall />
      </OnWall>

      {/* 3 · Certificates — spot-lit frames, marble pedestal with a gold trophy */}
      <OnWall i={idx("certificates")}>
        <CertificatesWall />
      </OnWall>

      {/* 4 · Events — crystal star */}
      <OnWall i={idx("events")}>
        {/* warm floating book shelves behind the star display */}
        <Box p={[-2.35, 2.18, 0.15]} s={[3.05, 0.055, 0.34]} m={M.white} />
        <Box p={[-2.35, 1.42, 0.15]} s={[3.05, 0.055, 0.34]} m={M.white} />
        <Box p={[-2.35, 2.13, 0.33]} s={[3.0, 0.012, 0.012]} m={M.neon} cast={false} />
        <Box p={[-2.35, 1.37, 0.33]} s={[3.0, 0.012, 0.012]} m={M.neon} cast={false} />
        <Books from={-3.75} to={-2.75} y={2.21} z={0.15} seed={2} />
        <Books from={-2.25} to={-1.05} y={2.21} z={0.15} seed={5} />
        <Books from={-3.65} to={-2.9} y={1.45} z={0.15} seed={7} />
        <Books from={-2.25} to={-1.05} y={1.45} z={0.15} seed={3} />
        <Plant p={[-1.05, 2.21, 0.15]} s={0.72} />
        <Vine p={[-3.55, 2.15, 0.3]} len={1.35} />
        <Vine p={[-3.3, 2.15, 0.31]} len={1.05} />
        <Vine p={[-1.25, 1.4, 0.3]} len={0.9} />
        <EventsBanner p={[0, 3.05, 0.06]} />
        <EventWindow p={[3.35, 2.2, 0.02]} />
        <CrystalStar p={[1.1, 0, 1.0]} />
        <Sconce p={[1.1, 2.6, 0.08]} />
        <Plant p={[2.5, 0, 0.5]} tall s={1.15} />
      </OnWall>

      {/* 5 · Projects — desk with one project per screen */}
      <OnWall i={idx("projects")}>
        <FromOldWall x={-0.6}>
          <Desk />
          <Shelves />
          <Chair />
        </FromOldWall>
        <group position={[-0.6, 0, 0]}>
          <ProjectScreens />
        </group>
        <Plant p={[2.5, 0, 0.5]} tall s={1.1} />
      </OnWall>

      {/* 6 · Contact — the window */}
      <OnWall i={idx("contact")}>
        <WindowView />
        <Bench x={0.7} width={3.4} />
        <CatBed p={[1.5, 0.78, 0.4]} />
        <FlowerVase p={[-0.3, 0.78, 0.35]} />
        <Mug p={[0.4, 0.78, 0.45]} />
      </OnWall>
    </group>
  );
}

// ---------------------------------------------------------------------
function Wall() {
  return <Box p={[0, H / 2, -0.05]} s={[WALL_W + 0.15, H, 0.1]} m={M.wall} cast={false} />;
}

function EventsBanner({ p }: { p: V3 }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 768;
    const g = c.getContext("2d")!;
    g.beginPath();
    g.moveTo(36, 28); g.lineTo(476, 28); g.lineTo(476, 620); g.lineTo(256, 738); g.lineTo(36, 620); g.closePath();
    const fill = g.createLinearGradient(20, 20, 480, 740);
    fill.addColorStop(0, "#6e42ac"); fill.addColorStop(1, "#a465d0");
    g.fillStyle = fill; g.shadowColor = "rgba(105,56,160,.45)"; g.shadowBlur = 22; g.fill();
    g.shadowBlur = 0; g.strokeStyle = "#f5d59e"; g.lineWidth = 8; g.stroke();
    g.textAlign = "center"; g.fillStyle = "#f9e8d8";
    g.font = "600 68px system-ui, sans-serif";
    ["Learn", "Build", "Grow"].forEach((word, i) => g.fillText(word, 256, 235 + i * 96));
    g.fillStyle = "#ffd88e"; g.font = "88px Georgia, serif"; g.fillText("✦", 256, 620);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <group position={p}>
      <Box p={[0, 0.72, -0.015]} s={[1.02, 0.045, 0.055]} m={M.gold} cast={false} />
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={[0.96, 1.42]} />
        <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <Box p={[-0.36, 0.69, 0.045]} s={[0.012, 0.11, 0.012]} m={M.gold} cast={false} />
      <Box p={[0.36, 0.69, 0.045]} s={[0.012, 0.11, 0.012]} m={M.gold} cast={false} />
    </group>
  );
}

function EventWindow({ p }: { p: V3 }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 768;
    const g = c.getContext("2d")!;
    const sky = g.createLinearGradient(0, 0, 0, 768);
    sky.addColorStop(0, "#8d91e6"); sky.addColorStop(0.52, "#d6a9e6"); sky.addColorStop(1, "#ffd3b5");
    g.fillStyle = sky; g.fillRect(0, 0, 512, 768);
    const buildings = [[8,280,74,488],[88,210,92,558],[185,335,76,433],[272,165,112,603],[394,270,105,498]];
    buildings.forEach(([x,y,w,h], i) => {
      g.fillStyle = i % 2 ? "#7868b0" : "#665a9b"; g.fillRect(x, y, w, h);
      g.fillStyle = "rgba(255,239,185,.82)";
      for (let wy = y + 20; wy < 750; wy += 38) for (let wx = x + 12; wx < x + w - 8; wx += 25) {
        if (((wx + wy + i * 13) % 4) !== 0) g.fillRect(wx, wy, 9, 13);
      }
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <group position={p}>
      <mesh position={[0, 0, 0.095]}>
        <planeGeometry args={[1.72, 2.45]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {[-0.92, 0.92].map((x) => <Box key={`frame-${x}`} p={[x, 0, 0.12]} s={[0.08, 2.62, 0.09]} m={M.slate} cast={false} />)}
      {[-1.31, 1.31].map((y) => <Box key={`frame-y-${y}`} p={[0, y, 0.12]} s={[1.92, 0.08, 0.09]} m={M.slate} cast={false} />)}
      {[-0.47, 0.47].map((x) => <Box key={x} p={[x, 0, 0.12]} s={[0.045, 2.5, 0.04]} m={M.neon} cast={false} />)}
      <Box p={[0, 0, 0.12]} s={[0.04, 2.5, 0.04]} m={M.slate} cast={false} />
      <Box p={[0, 0.12, 0.12]} s={[1.8, 0.045, 0.04]} m={M.slate} cast={false} />
      <Box p={[0, -1.32, 0.12]} s={[1.92, 0.08, 0.16]} m={M.whiteGloss} cast={false} />
    </group>
  );
}

const WIN = { x0: -1.0, x1: 2.4, y0: 0.9, y1: 3.65 };
function WindowWall() {
  const half = (WALL_W + 0.15) / 2;
  return (
    <group>
      <Box p={[(-half + WIN.x0) / 2, H / 2, -0.05]} s={[WIN.x0 + half, H, 0.1]} m={M.wall} cast={false} />
      <Box p={[(WIN.x1 + half) / 2, H / 2, -0.05]} s={[half - WIN.x1, H, 0.1]} m={M.wall} cast={false} />
      <Box p={[(WIN.x0 + WIN.x1) / 2, WIN.y0 / 2, -0.05]} s={[WIN.x1 - WIN.x0, WIN.y0, 0.1]} m={M.wall} cast={false} />
      <Box p={[(WIN.x0 + WIN.x1) / 2, (WIN.y1 + H) / 2, -0.05]} s={[WIN.x1 - WIN.x0, H - WIN.y1, 0.1]} m={M.wall} cast={false} />
    </group>
  );
}

function WindowView() {
  const sky = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 512;
    const g = c.getContext("2d")!;
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#5f4fa8");
    grd.addColorStop(0.35, "#9d86d8");
    grd.addColorStop(0.62, "#e3b3dc");
    grd.addColorStop(0.82, "#ffcdb8");
    grd.addColorStop(1, "#ffe2c8");
    g.fillStyle = grd;
    g.fillRect(0, 0, 16, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const cityTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 64, 256);
    for (let y = 8; y < 256; y += 12) for (let x = 6; x < 60; x += 11) {
      const lit = ((x * 7 + y * 13) % 17) < 5;
      g.fillStyle = lit ? "#fff3c8" : "rgba(60,40,110,0.25)";
      g.fillRect(x, y, 6, 7);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 2);
    return t;
  }, []);
  const cx = (WIN.x0 + WIN.x1) / 2;
  const buildings = useMemo(() => {
    const out: { p: V3; s: V3; c: string }[] = [];
    let x = cx - 16;
    let i = 0;
    while (x < cx + 16) {
      const w = 1.1 + ((i * 37) % 10) / 6;
      const ht = 5 + ((i * 53) % 18);
      const far = i % 3 === 0;
      out.push({ p: [x, ht / 2 - 2, far ? -30 : -22], s: [w, ht, 2], c: far ? "#a596cf" : "#8574bf" });
      x += w + 0.5;
      i++;
    }
    out.push({ p: [cx + 2, 9, -26], s: [1.4, 22, 1.4], c: "#7c6bb8" });
    return out;
  }, [cx]);
  const blossoms = useMemo(() => Array.from({ length: 34 }, (_, i) => [cx - 7 + ((i * 29) % 140) / 10, -1.6 + ((i * 13) % 20) / 10, -9 - ((i * 7) % 5)] as V3), [cx]);
  return (
    <group>
      <mesh position={[cx, 6, -45]}>
        <planeGeometry args={[120, 50]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
      </mesh>
      {/* crescent moon */}
      <mesh position={[cx + 6, 13, -40]}>
        <circleGeometry args={[1.4, 32]} />
        <meshBasicMaterial color="#fff6e0" toneMapped={false} />
      </mesh>
      <mesh position={[cx + 6.5, 13.4, -39.9]}>
        <circleGeometry args={[1.3, 32]} />
        <meshBasicMaterial color="#7d6bc0" toneMapped={false} />
      </mesh>
      {buildings.map((b, i) => (
        <mesh key={i} position={b.p}>
          <boxGeometry args={b.s} />
          <meshBasicMaterial color={b.c} map={cityTex} />
        </mesh>
      ))}
      {blossoms.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.7 + (i % 4) * 0.2, 12, 10]} />
          <meshBasicMaterial color={i % 3 ? "#f0c6e4" : "#e2afd9"} />
        </mesh>
      ))}
      {/* frame */}
      <group position={[cx, 0, -0.02]}>
        <Box p={[0, WIN.y0, 0]} s={[WIN.x1 - WIN.x0 + 0.1, 0.06, 0.14]} m={M.slate} cast={false} />
        <Box p={[0, WIN.y1, 0]} s={[WIN.x1 - WIN.x0 + 0.1, 0.06, 0.14]} m={M.slate} cast={false} />
        {[-1.7, 0, 1.7].map((x) => <Box key={x} p={[x, (WIN.y0 + WIN.y1) / 2, 0]} s={[0.06, WIN.y1 - WIN.y0, 0.12]} m={M.slate} cast={false} />)}
      </group>
      <Curtain x={WIN.x0 - 0.35} />
      <Curtain x={WIN.x1 + 0.3} />
    </group>
  );
}

function Curtain({ x }: { x: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.9, 3.7, 20, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 18) * 0.04);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[x, 2.2, 0.15]}>
      <meshStandardMaterial color="#ffffff" transparent opacity={0.6} side={THREE.DoubleSide} roughness={1} />
    </mesh>
  );
}

function FloorCeiling() {
  const floor = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f7f1ee";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(200,185,190,${0.05 + (i % 4) * 0.02})`;
      g.lineWidth = 1 + (i % 3);
      g.beginPath();
      const y = (i * 97) % 1024;
      g.moveTo(0, y);
      g.bezierCurveTo(300, y + 40, 700, y - 30, 1024, y + 20);
      g.stroke();
    }
    g.strokeStyle = "rgba(190,175,180,0.5)";
    g.lineWidth = 3;
    for (let k = 0; k <= 4; k++) {
      g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.stroke();
      g.beginPath(); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[APOTHEM / Math.cos(Math.PI / AREAS.length) + 0.3, AREAS.length, Math.PI / 2 + Math.PI / AREAS.length]} />
        {/* polished marble: soft blurred reflections of the room */}
        <MeshReflectorMaterial map={floor} resolution={512} blur={[400, 120]} mixBlur={1} mixStrength={1.8} mixContrast={1} mirror={0} depthScale={0} roughness={0.22} metalness={0.05} color="#ffffff" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}>
        <circleGeometry args={[APOTHEM / Math.cos(Math.PI / AREAS.length) + 0.3, AREAS.length]} />
        <meshStandardMaterial color="#fbf7f4" roughness={1} />
      </mesh>
      {/* LED frames on the ceiling, one in front of each wall */}
      {AREAS.map((_, i) => {
        const t = i * STEP;
        const d = dirAt(t).multiplyScalar(3.4);
        return (
          <group key={i} position={[d.x, H - 0.02, d.z]} rotation={[0, -t, 0]}>
            <Box p={[0, 0, -0.75]} s={[2.6, 0.03, 0.05]} m={M.ledWarm} cast={false} />
            <Box p={[0, 0, 0.75]} s={[2.6, 0.03, 0.05]} m={M.ledWarm} cast={false} />
            <Box p={[-1.3, 0, 0]} s={[0.05, 0.03, 1.5]} m={M.ledWarm} cast={false} />
            <Box p={[1.3, 0, 0]} s={[0.05, 0.03, 1.5]} m={M.ledWarm} cast={false} />
          </group>
        );
      })}
      <mesh position={[0, H - 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.ledWarm}>
        <torusGeometry args={[1.2, 0.03, 8, 64]} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------
function Bench({ x, width = 2.8 }: { x: number; width?: number }) {
  return (
    <group position={[x, 0, 0]}>
      {/* floating sideboard: lifted off the floor with a warm light strip underneath */}
      <Box p={[0, 0.44, 0.28]} s={[width, 0.62, 0.55]} m={M.white} />
      <Box p={[0, 0.77, 0.3]} s={[width + 0.06, 0.05, 0.6]} m={M.whiteGloss} />
      <Box p={[0, 0.125, 0.5]} s={[width - 0.1, 0.012, 0.012]} m={M.neon} />
      <FloorGlow p={[0, 0.01, 0.55]} w={width + 0.6} d={0.9} />
      {[-1, 0, 1].map((k) => <Box key={k} p={[(k * width) / 3, 0.44, 0.56]} s={[0.012, 0.5, 0.006]} m={M.wall} />)}
    </group>
  );
}

function Rug({ p, w, d }: { p: V3; w: number; d: number }) {
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]}>
      <shapeGeometry args={[roundedRect(w, d, 0.25)]} />
      <meshStandardMaterial color="#f1ebf3" roughness={1} />
    </mesh>
  );
}
function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A soft additive pool of light on the floor (cheap fake bounce light). */
let glowTex: THREE.Texture | null = null;
function FloorGlow({ p, w, d, color = "#ffcf9e", opacity = 0.55 }: { p: V3; w: number; d: number; color?: string; opacity?: number }) {
  if (!glowTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.5, "rgba(255,255,255,0.35)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    glowTex = new THREE.CanvasTexture(c);
  }
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={glowTex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function OrbLamp({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.03, 0]} material={M.gold}><cylinderGeometry args={[0.09, 0.11, 0.06, 40]} /></mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.15, 48, 32]} />
        <meshStandardMaterial color="#fff2de" emissive="#ffd9a8" emissiveIntensity={1.6} />
      </mesh>
      <Glow p={[0, 0.2, 0]} s={1.3} color="#ffd29a" opacity={0.7} />
    </group>
  );
}

function Sconce({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <mesh material={M.gold}><cylinderGeometry args={[0.05, 0.05, 0.05, 32]} /></mesh>
      <mesh position={[0, 0.04, 0.08]}>
        <sphereGeometry args={[0.09, 40, 28]} />
        <meshStandardMaterial color="#fff6ea" emissive="#ffe0b8" emissiveIntensity={1.5} />
      </mesh>
      <Glow p={[0, 0.04, 0.1]} s={1.5} color="#ffd9b0" opacity={0.55} />
    </group>
  );
}

function Door({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0.02]}>
      <Box p={[0, 1.12, 0]} s={[1.24, 2.34, 0.04]} m={M.white} />
      <Box p={[0, 1.1, 0.03]} s={[1.08, 2.2, 0.05]} m={M.whiteGloss} />
      <Box p={[0, 1.62, 0.06]} s={[0.8, 0.85, 0.01]} m={M.wall} cast={false} />
      <Box p={[0, 0.6, 0.06]} s={[0.8, 0.75, 0.01]} m={M.wall} cast={false} />
      <mesh position={[0.42, 1.05, 0.1]} material={M.slate}><sphereGeometry args={[0.035, 16, 16]} /></mesh>
    </group>
  );
}

function FlowerVase({ p }: { p: V3 }) {
  const petals = useMemo(() => Array.from({ length: 16 }, (_, i) => [Math.cos(i * 2.4) * (0.08 + (i % 3) * 0.04), 0.42 + (i % 5) * 0.05, Math.sin(i * 2.4) * (0.08 + (i % 3) * 0.04)] as V3), []);
  return (
    <group position={p}>
      <mesh position={[0, 0.13, 0]} material={M.glass}><cylinderGeometry args={[0.07, 0.09, 0.26, 40]} /></mesh>
      {petals.map((q, i) => (
        <mesh key={i} position={q}>
          <sphereGeometry args={[0.05, 20, 14]} />
          <meshStandardMaterial color={i % 2 ? "#a98be0" : "#c7b0f0"} roughness={0.8} />
        </mesh>
      ))}
      <Box p={[0, 0.3, 0]} s={[0.01, 0.3, 0.01]} m={M.leafDark} cast={false} />
    </group>
  );
}
