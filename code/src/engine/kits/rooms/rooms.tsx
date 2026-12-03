// ENGINE kit "rooms" (engine v2.1, built for video 02): open-front interior rooms + furniture in the same toon style
// (flat toon materials, procedural canvas textures, the ink pass draws the outlines). Every piece also returns its
// checker solids so logic / framing gates know about it.
//   Room (back + side walls, optional door gap, floor, skirting), Desk, Chair, Piano, Board (chalk / text), Bench (judge),
//   FrameWall (N framed certificates that pop in), Bunting (string of triangle flags), Lanterns, Notes (floating music notes),
//   TextCard (any painted text on a plane). Use from a story set: import {...} from '../../engine/kits/rooms/rooms'.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawWood, drawWallpaper} from '../../look/draw';
import {pop, cl, type V3} from '../../core/clock';

export type Box = [number, number, number, number, number, number, string];
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 16, 12);
const tri = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return g; })();
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const MC = new Map<string, THREE.Material>();
/** cached toon material by colour */
export const tm = (c: string, o: THREE.MeshToonMaterialParameters = {}) => { const k = c + JSON.stringify(o); let m = MC.get(k); if (!m) { m = lookToon({color: c, ...o}); MC.set(k, m); } return m; };
const TC = new Map<string, THREE.Texture>();
/** painted text: lines of [text, relative size, colour]; bg colour or 'none' (transparent); optional border */
export function textTex(lines: [string, number, string?][], o: {w?: number; h?: number; bg?: string; border?: string; font?: string; align?: 'center' | 'left'} = {}) {
  const k = JSON.stringify([lines, o]); const hit = TC.get(k); if (hit) return hit;
  const w = o.w ?? 512, h = o.h ?? 256, c = cv(w, h), g = c.getContext('2d')!;
  if (o.bg && o.bg !== 'none') { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  if (o.border) { const b = Math.min(w, h) * 0.045; g.lineWidth = b; g.strokeStyle = o.border; g.strokeRect(b / 2, b / 2, w - b, h - b); }
  const tot = lines.reduce((a, l) => a + l[1], 0), H = h * 0.82; let y = h * 0.09; g.textBaseline = 'middle'; g.textAlign = o.align ?? 'center';
  for (const [t, wt, col] of lines) { const lh = (H * wt) / tot; let fs = lh * 0.84; g.font = `900 ${fs}px ${o.font ?? FONT}`; while (g.measureText(t).width > w * 0.86 && fs > 6) { fs *= 0.95; g.font = `900 ${fs}px ${o.font ?? FONT}`; }
    g.fillStyle = col ?? INK; g.fillText(t, o.align === 'left' ? w * 0.07 : w / 2, y + lh / 2 + 2); y += lh; }
  const t = tex(c); TC.set(k, t); return t;
}
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
export {M as Mesh};

// ---------------- room ----------------
export type RoomP = {x0: number; x1: number; z0: number; z1: number; h?: number; wall?: string; paper?: boolean; floor?: string; door?: {side: 'L' | 'R'; z: number; w?: number}; trim?: string};
const wallMats = new Map<string, THREE.Material>();
const wallMat = (col: string, paper: boolean, len: number) => { const k = col + paper + len.toFixed(1); let m = wallMats.get(k);
  if (!m) { if (paper) { const t = drawWallpaper(1.333); t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 1.333, 1); m = lookToon({map: t, color: col}); } else m = lookToon({color: col}); wallMats.set(k, m); } return m; };
const floorMats = new Map<string, THREE.Material>();
const floorMat = (col: string, w: number, d: number) => { const k = col + w + d; let m = floorMats.get(k);
  if (!m) { const t = drawWood(col, {planks: 5, seed: 8}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.4, d / 1.2); m = lookToon({map: t}); floorMats.set(k, m); } return m; };
export const Room: React.FC<{r: RoomP}> = ({r}) => {
  const h = r.h ?? 3.2, T = 0.14, w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, trim = tm(r.trim ?? '#6e3b22');
  const side = (x: number, s: 'L' | 'R') => { const wm = wallMat(r.wall ?? '#e9d8b4', !!r.paper, d); const dr = r.door?.side === s ? r.door : null;
    if (!dr) return <M m={wm} p={[x, h / 2, cz]} s={[T, h, d]} />;
    const dw = dr.w ?? 1.2, a = dr.z - dw / 2, b = dr.z + dw / 2;
    return <group><M m={wm} p={[x, h / 2, (r.z0 + a) / 2]} s={[T, h, a - r.z0]} /><M m={wm} p={[x, h / 2, (b + r.z1) / 2]} s={[T, h, r.z1 - b]} />
      <M m={wm} p={[x, (2.3 + h) / 2, dr.z]} s={[T, h - 2.3, dw]} />
      <M m={trim} p={[x, 2.33, dr.z]} s={[T + 0.06, 0.08, dw + 0.16]} /><M m={trim} p={[x, 1.15, a - 0.04]} s={[T + 0.06, 2.3, 0.08]} /><M m={trim} p={[x, 1.15, b + 0.04]} s={[T + 0.06, 2.3, 0.08]} /></group>; };
  return <group>
    <M g={plane} m={floorMat(r.floor ?? '#a87a48', w, d)} p={[cx, 0.004, cz]} s={[w, d, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={wallMat(r.wall ?? '#e9d8b4', !!r.paper, w)} p={[cx, h / 2, r.z0 - T / 2]} s={[w + 2 * T, h, T]} />
    {side(r.x0 - T / 2, 'L')}{side(r.x1 + T / 2, 'R')}
    <M m={trim} p={[cx, 0.07, r.z0 + 0.02]} s={[w, 0.14, 0.04]} sh={false} />
    <M m={trim} p={[r.x0 + 0.02, 0.07, cz]} s={[0.04, 0.14, d]} sh={false} /><M m={trim} p={[r.x1 - 0.02, 0.07, cz]} s={[0.04, 0.14, d]} sh={false} />
    <M m={trim} p={[cx, h - 0.06, r.z0 + 0.03]} s={[w, 0.12, 0.06]} sh={false} />
  </group>;
};
export function roomSolids(r: RoomP, name: string): Box[] {
  const h = r.h ?? 3.2, T = 0.14, o: Box[] = [[r.x0 - T, r.x1 + T, 0, h, r.z0 - T, r.z0, name + ' back wall']];
  for (const s of ['L', 'R'] as const) { const x = s === 'L' ? r.x0 - T : r.x1, dr = r.door?.side === s ? r.door : null;
    if (!dr) o.push([x, x + T, 0, h, r.z0, r.z1, `${name} wall ${s}`]);
    else { const dw = dr.w ?? 1.2; o.push([x, x + T, 0, h, r.z0, dr.z - dw / 2, `${name} wall ${s}a`], [x, x + T, 0, h, dr.z + dw / 2, r.z1, `${name} wall ${s}b`], [x, x + T, 2.3, h, dr.z - dw / 2, dr.z + dw / 2, `${name} lintel`]); } }
  return o;
}

// ---------------- furniture ----------------
/** desk / table: centre p (floor), size [w, h, d], top colour, leg colour, optional cloth */
export const Desk: React.FC<{p: V3; s: V3; top?: string; leg?: string; cloth?: string; ry?: number; front?: boolean}> = ({p, s, top = '#8a4a2a', leg = '#5a2e1c', cloth, ry = 0, front}) => {
  const [w, h, d] = s, lt = tm(leg);
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={tm(top)} p={[0, h - 0.03, 0]} s={[w, 0.06, d]} />
    {front ? <M m={lt} p={[0, h / 2, d / 2 - 0.03]} s={[w - 0.04, h - 0.06, 0.05]} /> : null}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <M key={i} m={lt} p={[a * (w / 2 - 0.06), (h - 0.06) / 2, b * (d / 2 - 0.06)]} s={[0.07, h - 0.06, 0.07]} />)}
    {cloth && <><M m={tm(cloth)} p={[0, h + 0.002, 0]} s={[w + 0.08, 0.012, d + 0.08]} sh={false} /><M m={tm(cloth)} p={[0, h - 0.16, d / 2 + 0.045]} s={[w + 0.08, 0.32, 0.012]} /><M m={tm(cloth)} p={[0, h - 0.16, -d / 2 - 0.045]} s={[w + 0.08, 0.32, 0.012]} /></>}
  </group>;
};
export const deskSolid = (p: V3, s: V3, n: string): Box => [p[0] - s[0] / 2, p[0] + s[0] / 2, 0, s[1], p[2] - s[2] / 2, p[2] + s[2] / 2, n];
export const Chair: React.FC<{p: V3; ry?: number; col?: string}> = ({p, ry = 0, col = '#7a3b22'}) => { const m = tm(col);
  return <group position={p} rotation={[0, ry, 0]}><M m={m} p={[0, 0.46, 0]} s={[0.44, 0.05, 0.42]} /><M m={m} p={[0, 0.78, -0.19]} s={[0.44, 0.6, 0.05]} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <M key={i} m={m} p={[a * 0.18, 0.23, b * 0.17]} s={[0.05, 0.46, 0.05]} />)}</group>; };
/** upright piano, keyboard facing +z of the group */
export const Piano: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const body = tm('#3a2218'), keys = useMemo(() => lookToon({map: (() => { const c = cv(512, 64), g = c.getContext('2d')!; g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 64); g.fillStyle = INK; for (let i = 0; i < 26; i++) g.fillRect(i * 19.7, 0, 2, 64); for (let i = 0; i < 26; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) g.fillRect(i * 19.7 + 13, 0, 11, 38); return tex(c); })()}), []);
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={body} p={[0, 0.65, -0.12]} s={[1.5, 1.3, 0.5]} /><M m={body} p={[0, 0.72, 0.2]} s={[1.5, 0.06, 0.32]} /><M m={keys} g={plane} p={[0, 0.755, 0.2]} s={[1.38, 0.26, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={body} p={[-0.72, 0.4, 0.2]} s={[0.06, 0.8, 0.34]} /><M m={body} p={[0.72, 0.4, 0.2]} s={[0.06, 0.8, 0.34]} /><M m={tm('#c9a24a')} p={[0, 1.0, 0.14]} s={[0.5, 0.2, 0.02]} sh={false} />
    <M m={tm('#fbf3e0')} p={[0.0, 1.06, 0.12]} s={[0.36, 0.26, 0.01]} r={[-0.2, 0, 0]} sh={false} /></group>; };
/** wall board with painted text (chalkboard, notice, seal): centre p, size [w, h] */
export const Board: React.FC<{p: V3; w: number; h: number; t: THREE.Texture; frame?: string; ry?: number}> = ({p, w, h, t, frame = '#8a5a30', ry = 0}) => {
  const m = useMemo(() => lookToon({map: t}), [t]);
  return <group position={p} rotation={[0, ry, 0]}><M m={tm(frame)} p={[0, 0, 0.0]} s={[w + 0.12, h + 0.12, 0.05]} /><M g={plane} m={m} p={[0, 0, 0.028]} s={[w, h, 1]} sh={false} /></group>;
};
/** raised judge's bench: centre p (floor), facing +z */
export const Bench: React.FC<{p: V3; w?: number; h?: number}> = ({p, w = 3.0, h = 1.1}) => { const wd = tm('#6e3b22'), wl = tm('#8a4a2a');
  return <group position={p} scale={[1, h / 1.1, 1]}><M m={wl} p={[0, 0.55, 0]} s={[w, 1.1, 0.8]} /><M m={wd} p={[0, 1.13, 0.05]} s={[w + 0.12, 0.07, 0.95]} />
    {[-1, 0, 1].map((i) => <M key={i} m={wd} p={[i * w / 3, 0.55, 0.41]} s={[w / 3 - 0.18, 0.8, 0.02]} />)}<M m={tm('#c9a24a')} p={[0, 0.9, 0.42]} s={[0.5, 0.18, 0.02]} sh={false} /></group>; };
export const benchSolid = (p: V3, w = 3.0, h = 1.1): Box => [p[0] - w / 2 - 0.06, p[0] + w / 2 + 0.06, 0, h + 0.07, p[2] - 0.45, p[2] + 0.48, 'judge bench'];

/** grid of framed certificates on a wall facing +z: n frames pop in one by one from `t0` (seconds of the local clock `t`), `gap` s apart */
export const FrameWall: React.FC<{p: V3; cols: number; rows: number; n: number; t: number; t0: number; gap: number; label: (i: number) => string}> = ({p, cols, rows, n, t, t0, gap, label}) => {
  const frame = tm('#6e3b22'), mats = useMemo(() => Array.from({length: n}, (_, i) => lookToon({map: textTex([['PATENT', 1.1, '#7a2f1c'], ['No. ' + label(i), 0.8, INK], ['★', 0.9, '#c9a24a']], {w: 256, h: 320, bg: '#fbf3e0', border: '#c9a24a'})})), [n]);
  return <group position={p}>{mats.map((m, i) => { const k = pop(cl((t - t0 - i * gap) / 0.25)); if (k <= 0.001) return null;
    const c = i % cols, r = Math.floor(i / cols), x = (c - (cols - 1) / 2) * 0.62, y = ((rows - 1) / 2 - r) * 0.72;
    return <group key={i} position={[x, y, 0]} scale={k}><M m={frame} p={[0, 0, 0]} s={[0.5, 0.6, 0.04]} /><M g={plane} m={m} p={[0, 0, 0.022]} s={[0.42, 0.52, 1]} sh={false} /></group>; })}</group>;
};

// ---------------- decorations ----------------
/** a string of triangle flags hung from a to b (sagging); colours cycle */
export const Bunting: React.FC<{a: V3; b: V3; n?: number; sag?: number; cols?: string[]; wind?: number}> = ({a, b, n = 18, sag = 0.5, cols = ['#c8432a', '#f2b234', '#2f6f73', '#f4ead6', '#5b7fb5', '#3f9a8c'], wind = 0}) => {
  const mats = useMemo(() => cols.map((c) => lookToon({color: c, side: THREE.DoubleSide})), [cols.join()]);
  const P = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
  const ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), line: THREE.Vector3[] = Array.from({length: 24}, (_, i) => new THREE.Vector3(...P(i / 23)));
  return <group>
    <mesh><tubeGeometry args={[new THREE.CatmullRomCurve3(line), 32, 0.008, 4, false]} /><meshBasicMaterial color={INK} /></mesh>
    {Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n, q = P(u); return <mesh key={i} geometry={tri} material={mats[i % mats.length]} position={q} rotation={[Math.sin(wind + i * 1.7) * 0.25, ry, 0]} scale={[0.26, 0.3, 1]} />; })}
  </group>;
};
/** paper lanterns along a line a->b, hanging at height y */
export const Lanterns: React.FC<{a: V3; b: V3; n?: number; cols?: string[]}> = ({a, b, n = 8, cols = ['#d0402a', '#f4ead6']}) => {
  const ms = useMemo(() => cols.map((c) => lookToon({color: c, emissive: c, emissiveIntensity: 0.25})), [cols.join()]);
  return <group>{Array.from({length: n}, (_, i) => { const u = n > 1 ? i / (n - 1) : 0.5, q: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    return <group key={i} position={q}><M m={tm(INK)} g={cyl} p={[0, 0.2, 0]} s={[0.006, 0.4, 0.006]} sh={false} /><M m={ms[i % ms.length]} g={sph} p={[0, -0.12, 0]} s={[0.17, 0.22, 0.17]} />
      <M m={tm(INK)} g={cyl} p={[0, 0.08, 0]} s={[0.08, 0.04, 0.08]} sh={false} /><M m={tm(INK)} g={cyl} p={[0, -0.33, 0]} s={[0.08, 0.04, 0.08]} sh={false} /></group>; })}</group>;
};
const noteTex = (() => { if (typeof document === 'undefined') return null as any; const c = cv(128, 128), g = c.getContext('2d')!;
  g.font = `900 110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('♪', 64, 70); g.fillStyle = '#fbf3e0'; g.fillText('♪', 64, 70); return tex(c); })();
const noteMat = (() => { if (typeof document === 'undefined') return null as any; return new THREE.MeshBasicMaterial({map: noteTex, transparent: true, depthWrite: false, side: THREE.DoubleSide}); })();
/** music notes rising from p: k = amount (0 = none), t = local seconds, spread = width; always face the camera */
export const Notes: React.FC<{p: V3; t: number; k?: number; n?: number; spread?: number; rise?: number; cam: THREE.Vector3; size?: number; col?: string}> = ({p, t, k = 1, n = 6, spread = 0.5, rise = 1.4, cam, size = 0.22, col}) => {
  const m = useMemo(() => { if (!col) return noteMat; const mm = noteMat.clone(); mm.color = new THREE.Color(col); return mm; }, [col]);
  if (k <= 0.01) return null; const ry = Math.atan2(cam.x - p[0], cam.z - p[2]);
  return <group position={p}>{Array.from({length: n}, (_, i) => { const ph = ((t * 0.55 + i / n) % 1), x = Math.sin(i * 2.3 + t * 1.6) * spread * (0.3 + ph), y = ph * rise;
    const a = Math.min(1, ph * 5) * Math.min(1, (1 - ph) * 3) * k; if (a < 0.02) return null;
    return <mesh key={i} geometry={plane} material={m} position={[x, y, 0]} rotation={[0, ry, Math.sin(t * 3 + i) * 0.3]} scale={size * (0.7 + 0.5 * a)} />; })}</group>;
};
/** a flat painted card (newspaper, document, sign) */
export const TextCard: React.FC<{p: V3; w: number; h: number; t: THREE.Texture; r?: V3; s?: number; ink?: boolean}> = ({p, w, h, t, r = [0, 0, 0], s = 1}) => {
  const m = useMemo(() => lookToon({map: t, side: THREE.DoubleSide}), [t]);
  return <mesh geometry={plane} material={m} position={p} rotation={r} scale={[w * s, h * s, 1]} castShadow receiveShadow />;
};
