// 02_karaoke set: the kit's downtown block re-signed as Manila + the kit's workshop + three open-front rooms (engine/kits/rooms)
// + the hero prop (the Sing-Along box) + story props. Hand-held props (mic, paper, instruments) follow the rig's hands via charPts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawPlaque} from '../../engine/look/draw';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {UNITS} from '../../engine/kits/downtown/townData';
import {Car} from '../../engine/kits/downtown/street';
import {Room, Desk, Chair, Piano, Board, Bench, FrameWall, Bunting, Lanterns, Notes, TextCard, textTex, tm, Mesh as Mm} from '../../engine/kits/rooms/rooms';
import {charPts} from '../../engine/camera/camera';
import {cl, pop, ease, T, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FIESTA, KBOX_FIESTA, CLASS, PIANO, CHAIRS, KBOX_SHOP, OFFICE, DESK_I, DESK_R, DESK_S, FRAMES, COURT, BENCH, BENCH_H, TABLE_R, TABLE_X, TABLE_S, KOBE} from './layout';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_karaoke/voice.wav', bed: null};   // v4: Ramon – Pisolohiya (ElevenLabs eleven_v4)

// ---------- Manila signs (story-only rename of the kit's 1930s block; runs before the town atlas is painted) ----------
const RENAME: Record<string, [string, string?]> = {
  'HATS & DRY GOODS': ['SINGING SCHOOL'], 'THE OKLAHOMA NEWS': ['PAHAYAGAN', 'BALITA'], 'DRUG STORE': ['BOTIKA', 'BOTIKA'], 'CAFE': ['CARINDERIA'],
  'HOTEL LEE': ['HOTEL MAYNILA', 'HOTEL'], 'BAKERY': ['PANADERIA'], 'BARBER SHOP': ['BARBERYA'], 'FIVE & DIME': ['BAZAR', 'MURA!'],
  'RIALTO': ['SNACK BAR', 'SNACK'], 'TAILOR': ['KOBE MUSIC'], 'HOTEL KINGKADE': ['HOTEL KOBE', 'HOTEL'], 'DINER': ['KAINAN'], 'LAUNDRY': ['LABAHAN'],
  'TOYS': ['LARUAN'], 'DEPARTMENT STORE': ['DEPARTMENT STORE', 'TINDAHAN'], 'FIRST NATIONAL BANK': ['BANGKO'],
};
for (const u of UNITS) { const r = RENAME[u.sign]; if (r) { u.sign = r[0]; if (u.blade) u.blade = r[1] ?? u.blade; } }

// ---------- materials ----------
const INK = '#241726';
const cvs = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** the Sing-Along box front panel: two cassette decks, VU meters, knobs, speaker grille */
const panelTex = (base: string, accent: string) => { const [c, g] = cvs(512, 296);
  g.fillStyle = base; g.fillRect(0, 0, 512, 296); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, 506, 290);
  // speaker grille (left)
  g.fillStyle = '#2b2430'; g.beginPath(); g.arc(98, 150, 78, 0, 7); g.fill(); g.strokeStyle = '#6a5a50'; g.lineWidth = 3; for (let r = 18; r < 78; r += 12) { g.beginPath(); g.arc(98, 150, r, 0, 7); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(98, 150, 78, 0, 7); g.stroke();
  // two cassette doors
  for (const x of [196, 346]) { g.fillStyle = '#1e1a24'; g.fillRect(x, 40, 140, 92); g.strokeStyle = INK; g.strokeRect(x, 40, 140, 92); g.fillStyle = '#fbf3e0'; g.fillRect(x + 14, 58, 112, 50);
    g.fillStyle = INK; g.beginPath(); g.arc(x + 44, 83, 11, 0, 7); g.arc(x + 96, 83, 11, 0, 7); g.fill(); g.fillStyle = accent; g.fillRect(x + 14, 58, 112, 10); }
  // VU meters
  for (const x of [196, 346]) { g.fillStyle = '#f6d890'; g.fillRect(x, 150, 140, 52); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x, 150, 140, 52);
    g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x + 18 + i * 17, 162); g.lineTo(x + 18 + i * 17, 172); g.stroke(); } g.strokeStyle = '#c8432a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 70, 198); g.lineTo(x + 100, 160); g.stroke(); }
  // knobs + buttons
  for (let i = 0; i < 5; i++) { const x = 214 + i * 56; g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(x, 246, 17, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(x, 246); g.lineTo(x + 8, 234); g.stroke(); }
  return ctex(c); };
const useSetMats = () => useMemo(() => ({
  panel: lookToon({map: panelTex('#c9a26a', '#c8432a')}), panelX: lookToon({map: panelTex('#8fb0d0', '#2a5f9a')}), panelI: lookToon({map: panelTex('#c8c4bc', '#2f6f73')}),
  wood: tm('#6e3b22'), woodX: tm('#2a4a6a'), woodI: tm('#5a5a62'), chrome: tm('#d8d8dc'), black: tm('#1e1a24'), red: tm('#c8432a'),
  label: lookToon({map: drawPlaque([['SING-ALONG', 1.2, '#f6e7b4'], ['SYSTEM', 0.9, '#e9b64a']], {w: 512, h: 192, bg: '#7a2f1c', border: '#e9b64a', rivets: true})}),
  voice: lookToon({map: textTex([['BOSES', 1, INK]], {w: 256, h: 128, bg: '#fbf3e0', border: INK}), side: THREE.DoubleSide, transparent: true}),
  cross: new THREE.MeshBasicMaterial({color: '#d0302a'}),
  paper: lookToon({map: textTex([['ANG BALITA', 0.55, INK], ['KARAOKE', 1.2, '#b2391f'], ['SALAMAT,', 0.7, INK], ['JAPAN!', 0.9, INK]], {w: 512, h: 640, bg: '#efe6d0'}), side: THREE.DoubleSide}),
  formI: lookToon({map: textTex([['PATENT', 0.8, INK], ['APPLICATION', 0.45, INK], ['', 0.3], ['INOUE', 0.6, '#5a5866'], ['________', 0.5, '#8a8070'], ['________', 0.5, '#8a8070']], {w: 384, h: 512, bg: '#fbf6ea', border: '#8a8070'})}),
  formR: lookToon({map: textTex([['PATENT', 0.8, INK], ['APPLICATION', 0.45, INK], ['', 0.3], ['DEL ROSARIO', 0.6, '#7a2f1c'], ['SING-ALONG', 0.5, INK], ['SYSTEM', 0.5, INK]], {w: 384, h: 512, bg: '#fbf6ea', border: '#8a8070'})}),
  stamp83: lookToon({map: textTex([['PATENTED', 0.8, '#c8302a'], ['1983', 1.1, '#c8302a']], {w: 256, h: 160, bg: 'none', border: '#c8302a'}), transparent: true, depthWrite: false}),
  stamp86: lookToon({map: textTex([['PATENTED', 0.8, '#c8302a'], ['1986', 1.1, '#c8302a']], {w: 256, h: 160, bg: 'none', border: '#c8302a'}), transparent: true, depthWrite: false}),
  plateI: lookToon({map: textTex([['INOUE', 1, '#f2e3c0']], {w: 256, h: 64, bg: '#2b2430'})}), plateR: lookToon({map: textTex([['DEL ROSARIO', 1, '#f2e3c0']], {w: 256, h: 64, bg: '#2b2430'})}),
  chalk: textTex([['DO  RE  MI', 1, '#f4f1e6'], ['FA  SO  LA  TI  DO', 0.8, '#f4f1e6'], ['♪  ♫  ♪', 0.7, '#f6d890']], {w: 512, h: 256, bg: '#2d4036'}),
  seal: textTex([['⚖', 1.4, '#c9a24a'], ['HUKUMAN', 0.7, '#f2e3c0']], {w: 256, h: 256, bg: '#4a2418', border: '#c9a24a'}),
  kobe: textTex([['カラオケ', 1, '#f4ead6']], {w: 256, h: 96, bg: '#b2391f'}),
  lechon: tm('#b8642a'), apple: tm('#d83a2a'), rice: tm('#fbf6ea'), pancit: tm('#e8b050'), plate: tm('#f4ecd8'), bottle: tm('#5a2a1c'), cake: tm('#f0c8d0'),
}), []);
type SM = ReturnType<typeof useSetMats>;
export const useSetData = () => {
  const m = useMats(), s = useSetMats();
  useMemo(() => { m.sign.map = drawPlaque([['SARI-SARI STORE', 2.4, '#f6e7b4'], ['BIGAS · DE LATA · KENDI', 0.8, '#e9b64a']], {w: 1024, h: 288, bg: '#27493f', border: '#c8432a', inner: '#e9b64a', rivets: true}); m.sign.needsUpdate = true;
    (m as any).sign2.map = drawPlaque([['MAYNILA', 1.2, '#f2e3c0'], ['1975', 1.6, '#f2e3c0']], {w: 512, h: 640, bg: '#2f6f73', border: '#f2e3c0'}); (m as any).sign2.needsUpdate = true;
    m.help.map = drawPlaque([['TINDAHAN', 1, '#b2391f']], {w: 1024, h: 512, bg: '#f2e3c0', border: '#b2391f'}); m.help.needsUpdate = true; }, [m]);
  return {m, s};
};
type D = ReturnType<typeof useSetData>;

// ---------- the hero prop: the Sing-Along box (kind: r = Roberto's, x = the copy in court, i = Inoue's machine) ----------
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 16), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10);
export const KBox: React.FC<{s: SM; p: V3; ry?: number; kind?: 'r' | 'x' | 'i'; label?: number; mic?: boolean; sc?: number}> = ({s, p, ry = 0, kind = 'r', label = 0, mic = true, sc = 1}) => {
  const body = kind === 'x' ? s.woodX : kind === 'i' ? s.woodI : s.wood, panel = kind === 'x' ? s.panelX : kind === 'i' ? s.panelI : s.panel, W = 0.56, H = 0.32, Dp = 0.34;
  return <group position={p} rotation={[0, ry, 0]} scale={sc}>
    <Mm m={body} p={[0, H / 2, 0]} s={[W, H, Dp]} /><Mm g={plane} m={panel} p={[0, H / 2, Dp / 2 + 0.002]} s={[W - 0.02, H - 0.02, 1]} sh={false} />
    {/* carry handle + feet */}
    <Mm m={s.chrome} p={[-0.16, H + 0.04, 0]} s={[0.02, 0.08, 0.02]} /><Mm m={s.chrome} p={[0.16, H + 0.04, 0]} s={[0.02, 0.08, 0.02]} /><Mm m={s.chrome} p={[0, H + 0.08, 0]} s={[0.34, 0.02, 0.025]} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Mm key={i} g={cyl} m={s.black} p={[a * (W / 2 - 0.05), 0.008, b * (Dp / 2 - 0.05)]} s={[0.025, 0.016, 0.025]} sh={false} />)}
    {/* label plaque pops in on "Sing-Along System" */}
    {label > 0.001 && <group position={[0, H + 0.2, Dp / 2 - 0.04]} scale={pop(label)}><Mm m={s.label} p={[0, 0, 0]} s={[0.5, 0.19, 0.02]} /></group>}
    {/* resting mic + coiled cable */}
    {mic && <group position={[W / 2 + 0.06, 0.03, 0.06]} rotation={[0, 0.4, Math.PI / 2]}><Mm g={cyl} m={s.black} p={[0, 0, 0]} s={[0.022, 0.16, 0.022]} /><Mm g={sph} m={s.chrome} p={[0, 0.1, 0]} s={[0.038, 0.038, 0.038]} /></group>}
  </group>;
};
/** hand-held mic, right hand (front view) */
const Mic: React.FC<{s: SM; at: THREE.Vector3; cam: THREE.Vector3}> = ({s, at, cam}) => { const d = cam.clone().sub(at).setY(0).normalize().multiplyScalar(0.05);
  return <group position={[at.x + d.x, at.y + 0.04, at.z + d.z]} rotation={[0, Math.atan2(cam.x - at.x, cam.z - at.z), 0.25]}>
    <Mm g={cyl} m={s.black} p={[0, 0, 0]} s={[0.024, 0.17, 0.024]} /><Mm g={sph} m={s.chrome} p={[0, 0.1, 0]} s={[0.042, 0.042, 0.042]} /></group>; };

// ---------- set pieces ----------
const Fiesta: React.FC<{d: D; t: number; cam: THREE.Vector3; notes: number}> = ({d, t, cam, notes}) => { const s = d.s, [x, , z] = FIESTA.table;
  return <group>
    <Desk p={FIESTA.table} s={FIESTA.tableS} cloth="#f4ecd8" top="#7a3b22" />
    <Desk p={FIESTA.ktable} s={FIESTA.ktableS} cloth="#c8432a" top="#7a3b22" />
    <KBox s={s} p={KBOX_FIESTA} ry={0.15} mic={false} label={1} />
    {/* food: lechon, rice, pancit, cake, bottles */}
    <group position={[x, FIESTA.tableS[1], z]}>
      <Mm m={s.plate} g={cyl} p={[-0.2, 0.01, 0]} s={[0.42, 0.02, 0.26]} /><Mm m={s.lechon} g={sph} p={[-0.2, 0.13, 0]} s={[0.36, 0.13, 0.16]} /><Mm m={s.apple} g={sph} p={[-0.56, 0.14, 0]} s={[0.05, 0.05, 0.05]} />
      <Mm m={s.plate} g={cyl} p={[0.75, 0.01, 0.05]} s={[0.2, 0.02, 0.2]} /><Mm m={s.rice} g={sph} p={[0.75, 0.04, 0.05]} s={[0.15, 0.1, 0.15]} />
      <Mm m={s.plate} g={cyl} p={[-1.25, 0.01, 0.0]} s={[0.22, 0.02, 0.22]} /><Mm m={s.pancit} g={cyl} p={[-1.25, 0.04, 0.0]} s={[0.17, 0.05, 0.17]} />
      <Mm m={s.cake} g={cyl} p={[1.4, 0.09, -0.05]} s={[0.16, 0.18, 0.16]} />
      {[0.25, 0.4, 1.05, -0.9].map((bx, i) => <Mm key={i} m={s.bottle} g={cyl} p={[bx, 0.12, -0.22 + (i % 2) * 0.1]} s={[0.035, 0.24, 0.035]} />)}
    </group>
    {/* bunting between the lamp posts (both curbs) */}
    <Bunting a={[15.75, 3.35, 7.9]} b={[24.75, 3.35, 7.9]} n={22} sag={0.35} wind={t * 2} />
    <Bunting a={[15.75, 3.35, 7.9]} b={[24.75, 3.35, 18.5]} n={30} sag={0.7} wind={t * 2 + 1} />
    <Bunting a={[24.75, 3.35, 7.9]} b={[15.75, 3.35, 18.5]} n={30} sag={0.7} wind={t * 2 + 2} cols={['#f2b234', '#5b7fb5', '#c8432a', '#f4ead6']} />
    <Notes p={[KBOX_FIESTA[0], KBOX_FIESTA[1] + 0.45, KBOX_FIESTA[2]]} t={t} k={notes} cam={cam} n={5} spread={0.35} />
  </group>; };

const Classroom: React.FC<{d: D}> = ({d}) => <group>
  <Room r={CLASS} />
  <Piano p={PIANO} />
  <Board p={[-11.4, 1.75, -11.93]} w={2.6} h={1.25} t={d.s.chalk} />
  {[0, 1, 2, 3, 5].map((i) => <Chair key={i} p={CHAIRS[i]} />)}   {/* only chairs someone sits on (empty front-row backs hid the class) */}
  <Board p={[-15.93, 1.9, -8.4]} ry={Math.PI / 2} w={1.0} h={0.8} t={textTex([['♪', 1.2, '#c8432a'], ['KANTA', 0.7, INK]], {w: 256, h: 200, bg: '#fbf3e0'})} frame="#6e3b22" />
  <pointLight position={[-12, 2.9, -6.5]} intensity={6} distance={10} decay={1.4} color="#ffd9a0" />
</group>;

const Office: React.FC<{d: D; t: number; t83: number; t86: number; frames: number; tf: number}> = ({d, t, t83, t86, frames, tf}) => { const s = d.s, top = DESK_S[1];
  const stampK = (t0: number) => cl((t - t0) / 0.12), press = (t0: number) => { const u = t - t0; return u < -0.35 || u > 0.5 ? 0 : u < 0 ? ease((u + 0.35) / 0.35) : 1 - ease(u / 0.5); };
  const sy = Math.max(press(t83), press(t86));
  return <group>
    <Room r={OFFICE} />
    <Desk p={DESK_I} s={DESK_S} top="#5a4a3a" leg="#3a2a22" front /><Desk p={DESK_R} s={DESK_S} top="#7a3b22" leg="#4a2418" front />
    <Chair p={[DESK_I[0], 0, DESK_I[2] - 0.75]} col="#4a3a2c" /><Chair p={[DESK_R[0] - 0.55, 0, DESK_R[2] - 0.8]} col="#4a2418" />
    {/* name plates */}
    <Mm m={s.plateI} p={[DESK_I[0], top + 0.05, DESK_I[2] + 0.32]} s={[0.5, 0.1, 0.03]} /><Mm m={s.plateR} p={[DESK_R[0], top + 0.05, DESK_R[2] + 0.32]} s={[0.6, 0.1, 0.03]} />
    {/* forms: Inoue's stays blank, Roberto's gets two stamps */}
    <Mm g={plane} m={s.formI} p={[DESK_I[0], top + 0.004, DESK_I[2] + 0.02]} s={[0.36, 0.48, 1]} r={[-Math.PI / 2, 0, 0.08]} sh={false} />
    <Mm g={plane} m={s.formR} p={[DESK_R[0], top + 0.004, DESK_R[2] + 0.02]} s={[0.36, 0.48, 1]} r={[-Math.PI / 2, 0, -0.06]} sh={false} />
    {stampK(t83) > 0 && <Mm g={plane} m={s.stamp83} p={[DESK_R[0] - 0.05, top + 0.007, DESK_R[2] - 0.08]} s={[0.24 * pop(stampK(t83)), 0.15 * pop(stampK(t83)), 1]} r={[-Math.PI / 2, 0, 0.2]} sh={false} />}
    {stampK(t86) > 0 && <Mm g={plane} m={s.stamp86} p={[DESK_R[0] + 0.06, top + 0.008, DESK_R[2] + 0.12]} s={[0.24 * pop(stampK(t86)), 0.15 * pop(stampK(t86)), 1]} r={[-Math.PI / 2, 0, -0.15]} sh={false} />}
    {/* the rubber stamp: comes down on each year */}
    <group position={[DESK_R[0] + (t > t86 - 0.4 ? 0.06 : -0.05), top + 0.02 + 0.45 * (1 - sy) + 0.3 * (sy === 0 ? 1 : 0), DESK_R[2] + (t > t86 - 0.4 ? 0.12 : -0.08)]}>
      <Mm m={s.red} p={[0, 0.03, 0]} s={[0.2, 0.05, 0.12]} /><Mm g={cyl} m={s.wood} p={[0, 0.14, 0]} s={[0.025, 0.18, 0.025]} /><Mm g={sph} m={s.wood} p={[0, 0.26, 0]} s={[0.06, 0.05, 0.06]} /></group>
    {/* Roberto's own box on his desk */}
    <KBox s={s} p={[DESK_R[0] - 0.55, top, DESK_R[2] - 0.1]} ry={0.3} sc={0.8} label={1} />
    {/* the wall of 20 */}
    <FrameWall p={FRAMES} cols={5} rows={4} n={frames} t={t} t0={tf} gap={0.09} label={(i) => String(5269 + i * 47)} />
    <pointLight position={[11.1, 2.9, -5.5]} intensity={7} distance={11} decay={1.4} color="#ffe2b8" />
  </group>; };

const Court: React.FC<{d: D; t: number; tHit: number}> = ({d, t, tHit}) => { const s = d.s, u = t - tHit, swing = u < -0.3 ? 0 : u < 0 ? -1.1 * ease((u + 0.3) / 0.3) : u < 0.08 ? -1.1 + 1.6 * (u / 0.08) : 0.5 * Math.max(0, 1 - (u - 0.08) / 0.4);
  return <group>
    <Room r={COURT} />
    <Bench p={BENCH} h={BENCH_H} />
    <Board p={[BENCH[0], 2.45, COURT.z0 + 0.05]} w={1.0} h={1.0} t={s.seal} frame="#c9a24a" />
    {/* gavel + block on the bench: swings down on "Pumanig" */}
    <group position={[BENCH[0] + 0.7, BENCH_H + 0.07, BENCH[2] + 0.2]}>
      <Mm g={cyl} m={s.wood} p={[0, 0.02, 0]} s={[0.1, 0.04, 0.1]} />
      <group position={[0.28, 0.06, 0]} rotation={[0, 0, 0.9 - (swing + 0.9)]}><Mm g={cyl} m={s.wood} p={[-0.14, 0, 0]} s={[0.014, 0.3, 0.014]} r={[0, 0, Math.PI / 2]} />
        <Mm g={cyl} m={s.wood} p={[-0.3, 0.0, 0]} s={[0.045, 0.16, 0.045]} /></group>
    </group>
    <Desk p={TABLE_R} s={TABLE_S} top="#6e3b22" leg="#4a2418" front /><Desk p={TABLE_X} s={TABLE_S} top="#6e3b22" leg="#4a2418" front />
    <KBox s={s} p={[TABLE_R[0] + 0.52, TABLE_S[1], TABLE_R[2] + 0.05]} ry={0.2} sc={0.85} label={1} />
    <KBox s={s} p={[TABLE_X[0] - 0.52, TABLE_S[1], TABLE_X[2] + 0.05]} ry={-0.2} sc={0.85} kind="x" />
    <pointLight position={[11.1, 2.9, -16.5]} intensity={7} distance={11} decay={1.4} color="#ffd9a0" />
  </group>; };

const Kobe: React.FC<{d: D; t: number; cam: THREE.Vector3; notes: number}> = ({d, t, cam, notes}) => { const s = d.s, [kx, , kz] = KOBE.keys, [sx, , sz] = KOBE.stool;
  return <group>
    <Lanterns a={[-41.5, 2.25, 5.15]} b={[-30.5, 2.25, 5.15]} n={12} />
    {/* electric keyboard on an X stand */}
    <group position={[kx, 0, kz]}><Mm m={s.black} p={[0, 0.86, 0]} s={[1.1, 0.08, 0.32]} /><Mm g={plane} m={s.chrome} p={[0, 0.905, 0.05]} s={[1.0, 0.16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      {[-1, 1].map((a) => <Mm key={a} m={s.black} p={[a * 0.25, 0.42, 0]} s={[0.04, 0.9, 0.04]} r={[0, 0, a * 0.5]} />)}</group>
    {/* his sing-along machine on a stool + a little paper sign */}
    <group position={[sx, 0, sz]}><Mm g={cyl} m={s.wood} p={[0, 0.3, 0]} s={[0.2, 0.6, 0.2]} /><KBox s={s} p={[0, 0.6, 0]} kind="i" ry={-0.25} sc={0.8} mic={false} /></group>
    <TextCard p={[sx + 0.05, 1.32, sz - 0.02]} w={0.6} h={0.22} t={s.kobe as any} />
    <Notes p={[sx, 1.0, sz]} t={t} k={notes} cam={cam} n={5} spread={0.3} col="#f6d890" />
  </group>; };

// ---------- the set ----------
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, cam, tod}) => { const t = f / 30, x = st.extra;
  return (<>
    <Set m={d.m} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    <Fiesta d={d} t={t} cam={cam} notes={x.includes('fiestaNotes') ? 1 : 0} />
    <Classroom d={d} />
    <Office d={d} t={t} t83={T('patent', '1983.')} t86={T('patent', '1986.')} frames={x.includes('frames') ? 20 : 0} tf={T('twenty', 'Dalawampung') - 0.2} />
    <Court d={d} t={t} tHit={T('court', 'Pumanig')} />
    <Kobe d={d} t={t} cam={cam} notes={x.includes('kobeNotes') ? 1 : 0} />
    {/* the workshop box: notes on "Patugtugin", the voice bubble leaves on "Alisin", the label pops on "Sing-Along" */}
    <KBox s={d.s} p={KBOX_SHOP} ry={0.1} label={st.label} mic={!st.held.some((h) => h.item === 'mic' && h.who === 'student')} />
    <Notes p={[KBOX_SHOP[0], KBOX_SHOP[1] + 0.4, KBOX_SHOP[2]]} t={t} k={x.includes('shopNotes') ? 1 : 0} cam={cam} n={6} spread={0.35} />
    {st.voice > 0 && st.voice < 1 && (() => { const u = st.voice, y = KBOX_SHOP[1] + 0.55 + u * 0.9, sc = pop(cl(u * 4)) * (1 - ease(cl((u - 0.7) / 0.3)));
      return <group position={[KBOX_SHOP[0] - u * 0.5, y, KBOX_SHOP[2] + 0.15]} rotation={[0, Math.atan2(cam.x - KBOX_SHOP[0], cam.z - KBOX_SHOP[2]), 0]} scale={sc}>
        <Mm g={plane} m={d.s.voice} p={[0, 0, 0]} s={[0.46, 0.23, 1]} sh={false} />
        {u > 0.3 && <><Mm g={plane} m={d.s.cross} p={[0, 0, 0.01]} s={[0.55, 0.05, 1]} r={[0, 0, 0.45]} sh={false} /><Mm g={plane} m={d.s.cross} p={[0, 0, 0.01]} s={[0.55, 0.05, 1]} r={[0, 0, -0.45]} sh={false} /></>}
      </group>; })()}
    {/* the evening montage: notes out of the windows of the whole block */}
    {x.includes('cityNotes') && [[-2.0, 5.6], [3.5, 6.4], [7.0, 5.9], [-7.5, 6.2], [12.0, 6.6], [-12.4, 5.8]].map(([wx, wy], i) =>
      <Notes key={i} p={[wx, wy, 4.4]} t={t + i * 0.37} k={1} cam={cam} n={4} spread={0.5} rise={1.6} size={0.34} col={['#f6d890', '#fbf3e0', '#f2b234'][i % 3]} />)}
  </>);
};
/** hand-held props: follow the rig hands (charPts) every frame */
export const SetAfter: React.FC<P> = ({d, f, st, cam, vel}) => <>
  {st.held.map((h, k) => { const i = st.people.findIndex((p) => p.who === h.who); if (i < 0) return null; const q = charPts(st.people[i], f, cam, vel[i]);
    const toCam = cam.clone().sub(q.hips).setY(0).normalize(), ry = Math.atan2(toCam.x, toCam.z);
    if (h.item === 'mic') return <Mic key={k} s={d.s} at={q.handR} cam={cam} />;
    if (h.item === 'paper') { const c = q.hips.clone().lerp(q.shoulders, 0.5).addScaledVector(toCam, 0.1), top = q.chin.y - 0.03, hh = Math.min(0.6, (top - q.hips.y + 0.12)), ww = hh * 0.8;   // paper hangs below the chin, never over the face
      return <group key={k} position={[c.x, top - hh / 2, c.z]} rotation={[0, ry, 0]}><Mm g={plane} m={d.s.paper} p={[0, 0, 0]} s={[ww, hh, 1]} /></group>; }
    if (h.item === 'drum') { const c = q.hips.clone().lerp(q.shoulders, 0.35).addScaledVector(toCam, 0.2); return <group key={k} position={[c.x, c.y, c.z]} rotation={[Math.PI / 2, 0, -ry]}>
      <Mm g={cyl} m={d.s.red} p={[0, 0, 0]} s={[0.36, 0.24, 0.36]} /><Mm g={cyl} m={tm('#fbf3e0')} p={[0, 0.125, 0]} s={[0.33, 0.01, 0.33]} sh={false} /></group>; }
    if (h.item === 'guitar') { const c = q.hips.clone().lerp(q.shoulders, 0.3).addScaledVector(toCam, 0.12); return <group key={k} position={[c.x, c.y, c.z]} rotation={[0, ry, 0.9]}>
      <Mm g={sph} m={tm('#c98a4a')} p={[0, -0.12, 0]} s={[0.19, 0.22, 0.06]} /><Mm g={sph} m={tm('#c98a4a')} p={[0, 0.1, 0]} s={[0.14, 0.15, 0.06]} /><Mm g={cyl} m={s_black(d)} p={[0, -0.02, 0.05]} s={[0.05, 0.01, 0.05]} r={[Math.PI / 2, 0, 0]} sh={false} />
      <Mm m={tm('#6e3b22')} p={[0, 0.48, 0]} s={[0.05, 0.6, 0.03]} /></group>; }
    if (h.item === 'trumpet') { const c = q.handR.clone().addScaledVector(toCam, 0.06); return <group key={k} position={[c.x, c.y + 0.05, c.z]} rotation={[0, ry, 0.3]}>
      <Mm g={cyl} m={tm('#e9b64a')} p={[0.12, 0, 0]} s={[0.02, 0.36, 0.02]} r={[0, 0, Math.PI / 2]} /><Mm g={new THREE.CylinderGeometry(0.3, 1, 1, 14)} m={tm('#e9b64a')} p={[0.34, 0, 0]} s={[0.08, 0.14, 0.08]} r={[0, 0, -Math.PI / 2]} /></group>; }
    return null; })}
</>;
const s_black = (d: D) => d.s.black;
