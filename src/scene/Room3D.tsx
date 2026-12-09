import { ContactShadows, Environment, Lightformer, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { scrollLive } from "../store";
import { AREAS, STEP } from "./areas";
import Room, { dirAt } from "./Room";
import { SceneCtx, type SceneApi } from "./Zones";

// Keep the room light and responsive; motion comes from a damped camera path.
export default function Room3D(api: SceneApi) {
  return (
    <Canvas className="room-canvas" dpr={[1, 1.35]} shadows camera={{ fov: 50, near: 0.05, far: 120, position: [0, 1.7, 0] }} gl={{ antialias: true, powerPreference: "high-performance", toneMappingExposure: 1.02 }}>
      <color attach="background" args={["#f4ece8"]} />
      <SceneCtx.Provider value={api}>
        <hemisphereLight args={["#fff8f3", "#d9d0da", 0.9]} />
        <ambientLight intensity={0.22} />
        <directionalLight position={[-3, 6, 4]} intensity={1.05} color="#fff0df" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-far={20} shadow-bias={-0.00012} />
        <directionalLight position={[4, 3, -3]} intensity={0.38} color="#d9d0ff" />
        <pointLight position={[0, 3.6, 0]} intensity={2.2} distance={12} decay={1.7} color="#ffe2c4" />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={1.2} color="#ffe6cf" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#d9c8ff" position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#ffd6b0" position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        </Environment>
        <Room />
        {/* soft grounding shadows, baked once (the room doesn't move) */}
        <ContactShadows frames={1} position={[0, 0.006, 0]} scale={17} resolution={768} blur={3.2} far={2.4} opacity={0.3} color="#5b3d7a" />
        <AmbientDust />
        <CameraRig />
      </SceneCtx.Provider>
    </Canvas>
  );
}

function AmbientDust() {
  const reduced = useMemo(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false, []);
  return reduced ? null : <Sparkles count={22} scale={[9, 3, 9]} position={[0, 2, 0]} size={0.7} speed={0.045} color="#fff7ec" opacity={0.22} />;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const sideVal = (i: number) => (AREAS[Math.max(0, Math.min(AREAS.length - 1, i))].side === "right" ? 0.17 : -0.17);

/** Turns with the page scroll: each section is one wall, the camera moves on a small circle facing outward. */
function CameraRig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const reduced = useMemo(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false, []);
  const cur = useRef({ p: scrollLive.p, v: 0, ox: 0, oy: 0 });
  const dir = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const focus = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const c = cur.current;
    const frame = Math.min(dt, 0.05);
    const target = THREE.MathUtils.clamp(scrollLive.p, 0, AREAS.length - 1);
    if (reduced) { c.p = target; c.v = 0; }
    else {
      const spring = 34;
      c.v += ((target - c.p) * spring - c.v * 2 * Math.sqrt(spring)) * frame;
      c.p += c.v * frame;
      if (Math.abs(target - c.p) < 0.0008 && Math.abs(c.v) < 0.004) { c.p = target; c.v = 0; }
    }
    const k = reduced ? 1 : 1 - Math.exp(-frame * 7.5);

    const portrait = size.width < size.height;
    const mobile = size.width <= 900;
    const fov = portrait ? 66 : 50;

    const theta = c.p * STEP;
    dir.copy(dirAt(theta));
    // Home: stand back near the far wall so the whole room is in view; scrolling on
    // glides forward onto the small circle the camera travels on.
    const near = portrait ? 0.1 : 1.2;
    const far = portrait ? -2.0 : -2.5;
    const h = smooth(Math.min(1, Math.max(0, c.p)));
    const r = far + (near - far) * h;
    const fovNow = fov + (portrait ? 4 : 8) * (1 - h);
    if (Math.abs(cam.fov - fovNow) > 0.01) { cam.fov = fovNow; cam.updateProjectionMatrix(); }
    const y = 1.68 + 0.045 * Math.sin(theta * 0.7);
    tangent.set(-dir.z, 0, dir.x);
    const arcOffset = Math.sin(theta * 0.55) * 0.075;
    cam.position.set(dir.x * r + tangent.x * arcOffset, y, dir.z * r + tangent.z * arcOffset);
    const focusDistance = r + 5;
    focus.set(dir.x * focusDistance + tangent.x * (arcOffset + 0.08), 1.5 + 0.025 * Math.sin(theta), dir.z * focusDistance + tangent.z * (arcOffset + 0.08));
    cam.lookAt(focus);

    // keep the wall display clear of the glass panel
    const i0 = Math.floor(c.p);
    const f = smooth(Math.min(1, Math.max(0, c.p - i0)));
    const wantX = mobile ? 0 : sideVal(i0) * (1 - f) + sideVal(i0 + 1) * f;
    const wantY = mobile ? 0.2 : 0;
    c.ox += (wantX - c.ox) * k;
    c.oy += (wantY - c.oy) * k;
    cam.setViewOffset(size.width, size.height, c.ox * size.width, c.oy * size.height, size.width, size.height);
  });
  return null;
}
