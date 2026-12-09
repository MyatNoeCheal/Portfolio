import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';
export const SERIF = '"Montserrat", "Plus Jakarta Sans", system-ui, sans-serif';
export const MONO = '"JetBrains Mono", ui-monospace, monospace';

/** Draws onto a canvas and returns it as a texture; redraws once web fonts finish loading. */
export function useCanvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[] = []) {
  const { tex, canvas } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { tex, canvas };
  }, [w, h]);
  useEffect(() => {
    const g = canvas.getContext("2d")!;
    const run = () => {
      g.clearRect(0, 0, w, h);
      draw(g, w, h);
      tex.needsUpdate = true;
    };
    run();
    document.fonts?.ready.then(run).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, tex, ...deps]);
  return tex;
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Word-wraps text; returns the y after the last line. */
export function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines = 99) {
  const words = text.split(/\s+/);
  let line = "";
  let n = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (g.measureText(test).width > maxW && line) {
      n++;
      if (n === maxLines) {
        g.fillText(line.replace(/\s*\S*$/, "") + "…", x, y);
        return y + lh;
      }
      g.fillText(line, x, y);
      y += lh;
      line = words[i];
    } else line = test;
  }
  if (line) g.fillText(line, x, y);
  return y + lh;
}

/** Light oak planks for the floor. */
export function makeFloorTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext("2d")!;
  const rows = 8;
  const rh = c.height / rows;
  for (let r = 0; r < rows; r++) {
    let x = -((r * 337) % 400);
    while (x < c.width) {
      const len = 380 + ((r * 97 + x) % 260);
      const l = 80 + ((r * 13 + Math.abs(x)) % 7);
      g.fillStyle = `hsl(${28 + (r % 3)}, ${30 + (x % 5)}%, ${l}%)`;
      g.fillRect(x, r * rh, len, rh);
      g.strokeStyle = "rgba(120,90,70,0.18)";
      g.lineWidth = 2;
      g.strokeRect(x, r * rh, len, rh);
      for (let k = 0; k < 6; k++) {
        g.strokeStyle = `rgba(150,110,80,${0.04 + (k % 3) * 0.02})`;
        g.beginPath();
        const yy = r * rh + 10 + k * (rh / 6);
        g.moveTo(x, yy);
        g.bezierCurveTo(x + len * 0.3, yy + 4, x + len * 0.6, yy - 4, x + len, yy + 2);
        g.stroke();
      }
      x += len;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3.5, 2.5);
  t.anisotropy = 8;
  return t;
}

/** Sunset sky behind the window. */
export function makeSkyTexture() {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 512;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#8ea4d8");
  grd.addColorStop(0.42, "#c9bfe0");
  grd.addColorStop(0.68, "#f3c9c0");
  grd.addColorStop(0.85, "#ffd6b8");
  grd.addColorStop(1, "#ffe9cf");
  g.fillStyle = grd;
  g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
