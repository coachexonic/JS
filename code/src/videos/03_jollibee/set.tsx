// 03_jollibee set: the kit's downtown block re-signed as Cubao 1975 + the kit's grocery front as the parlor's shop front
// + three open-front rooms (engine/kits/rooms): the parlor, a US diner, the kitchen. Hero object: the burger (brightest, most detailed).
// Brand rule: plain-text shop names only. No logos, mascots or copied trade dress (both signs use the kit palette, not brand colours).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawPlaque} from '../../engine/look/draw';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {UNITS} from '../../engine/kits/downtown/townData';
import {Car} from '../../engine/kits/downtown/street';
import {Room, Desk, Chair, Board, Bunting, TextCard, textTex, tm, Mesh as Mm} from '../../engine/kits/rooms/rooms';
import {charPts} from '../../engine/camera/camera';
import {cl, pop, ease, T, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
import {PARLOR, COUNTER, COUNTER_S, TUBS, GRILL, MENU, CAL, PARTY_T, PARTY_S, CUP_P, SHOP_SIGN, RIVAL_SIGN, DINER, DTABLE, DTABLE_S, DSEAT,
  KITCHEN, KCOUNTER, KCOUNTER_S, STOVE, DISH} from './layout';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '03_jollibee/voice.wav', bed: null};   // v1: Ramon – Pisolohiya (ElevenLabs eleven_v4)

// ---------- Cubao signs (story-only rename of the kit's 1930s block; runs before the town atlas is painted) ----------
const RENAME: Record<string, [string, string?]> = {
  'HATS & DRY GOODS': ['TELA AT DAMIT'], 'THE OKLAHOMA NEWS': ['PAHAYAGAN', 'BALITA'], 'DRUG STORE': ['BOTIKA', 'BOTIKA'], 'CAFE': ['CARINDERIA'],
  'HOTEL LEE': ['HOTEL CUBAO', 'HOTEL'], 'BAKERY': ['PANADERIA'], 'BARBER SHOP': ['BARBERYA'], 'FIVE & DIME': ['BAZAR', 'MURA!'],
  'RIALTO': ['NEW FRONTIER', 'SINE'], 'TAILOR': ['SASTRE'], 'HOTEL KINGKADE': ['HOTEL ARANETA', 'HOTEL'], 'DINER': ['KAINAN'], 'LAUNDRY': ['LABAHAN'],
  'TOYS': ['LARUAN'], 'DEPARTMENT STORE': ['DEPARTMENT STORE', 'TINDAHAN'], 'FIRST NATIONAL BANK': ['BANGKO'],
};
for (const u of UNITS) { const r = RENAME[u.sign]; if (r) { u.sign = r[0]; if (u.blade) u.blade = r[1] ?? u.blade; } }

// ---------- materials ----------
const INK = '#241726', RED = '#c8432a', CREAM = '#f6e7b4', GOLD = '#e9b64a';
const MENU_L: [string, number, string?][][] = [
  [['MENU', 0.8, GOLD], ['ICE CREAM', 1.0, '#f4f1e6'], ['', 0.7], ['', 0.7]],
  [['MENU', 0.8, GOLD], ['ICE CREAM', 1.0, '#f4f1e6'], ['SANDWICH', 0.9, '#f6d890'], ['', 0.7]],
  [['MENU', 0.8, GOLD], ['ICE CREAM', 1.0, '#f4f1e6'], ['SANDWICH', 0.9, '#f6d890'], ['HAMBURGER', 1.05, '#f2b234']],
];
const useSetMats = () => useMemo(() => ({
  menu: MENU_L.map((l) => textTex(l, {w: 512, h: 288, bg: '#2d4036'})),
  cal: Object.fromEntries([1975, 1978, 1979, 1980, 1981].map((y) => [y, textTex([['KALENDARYO', 0.5, '#fbf3e0'], [String(y), 1.3, INK]], {w: 256, h: 320, bg: '#fbf6ea', border: RED})])) as Record<number, THREE.Texture>,
  oldSign: lookToon({map: drawPlaque([['ICE CREAM HOUSE', 2.0, '#fbf6ea'], ['CUBAO', 0.8, '#f6d890']], {w: 1024, h: 256, bg: '#3f8a86', border: '#fbf6ea', inner: '#f6d890', rivets: true})}),
  newSign: lookToon({map: drawPlaque([['JOLLIBEE', 2.4, CREAM], ['HAMBURGER · ICE CREAM', 0.75, GOLD]], {w: 1024, h: 256, bg: RED, border: CREAM, inner: GOLD, rivets: true})}),
  rivalSign: lookToon({map: drawPlaque([["McDONALD'S", 2.2, '#fbf6ea'], ['HAMBURGERS', 0.75, '#cfe3e6']], {w: 1024, h: 256, bg: '#3d4a66', border: '#fbf6ea', inner: '#cfe3e6', rivets: true})}),
  usa: textTex([['U.S.A.', 1, '#fbf6ea']], {w: 512, h: 160, bg: '#2a5f9a', border: '#fbf6ea'}),
  diner: textTex([['DINER', 1.1, RED], ['OPEN 24 HRS', 0.5, '#2a5f9a']], {w: 512, h: 200, bg: '#fbf6ea', border: RED}),
  recipe: textTex([['RESIPE', 0.8, RED], ['+ tamis', 0.6, INK], ['+ manok', 0.6, INK], ['+ spaghetti', 0.6, INK]], {w: 256, h: 320, bg: '#fbf3e0', border: '#8a6a48', align: 'left'}),
  paper: lookToon({map: textTex([['ANG BALITA', 0.55, INK], ['KALAHATI!', 1.2, RED], ['NG BURGER AT', 0.5, INK], ['MANOK SA PILIPINAS', 0.5, INK]], {w: 512, h: 640, bg: '#efe6d0'}), side: THREE.DoubleSide}),
  notebook: lookToon({map: textTex([['NOTES', 0.6, '#2a5f9a'], ['lasa?', 0.8, INK], ['?', 1.0, RED]], {w: 256, h: 320, bg: '#fbf6ea', border: '#2a5f9a'}), side: THREE.DoubleSide}),
  // food (the burger is the hero: brightest and most detailed)
  bun: tm('#e8a04a'), bunTop: tm('#f0b058'), seed: tm('#fbf3e0'), patty: tm('#6a3420'), lettuce: tm('#7ab04a'), cheese: tm('#f6c83a'), sauce: tm('#d0402a'),
  cone: tm('#d8a058'), scoopP: tm('#f4b8c0'), scoopW: tm('#fbf3e0'), scoopC: tm('#8a5434'),
  chicken: tm('#c8762e'), bone: tm('#fbf3e0'), pasta: tm('#f2c86a'), red: tm(RED), hotdog: tm('#b2391f'), plate: tm('#f4ecd8'),
  tub: tm('#fbf6ea'), steel: tm('#c8c8cc'), black: tm('#2b2430'), wood: tm('#6e3b22'), bottle: tm('#c8302a'), cake: tm('#f0c8d0'), cakeTop: tm('#fbf6ea'),
  balloon: ['#c8432a', '#f2b234', '#3f9a8c', '#5b7fb5'].map((c) => lookToon({color: c, emissive: c, emissiveIntensity: 0.12})),
}), []);
type SM = ReturnType<typeof useSetMats>;
export const useSetData = () => {
  const m = useMats(), s = useSetMats();
  useMemo(() => { m.sign.map = drawPlaque([['ABANGAN...', 1.6, CREAM]], {w: 1024, h: 288, bg: '#27493f', border: CREAM}); m.sign.needsUpdate = true;   // behind the swap sign: seen between the two signs ("coming soon")
    (m as any).sign2.map = drawPlaque([['ICE', 1.2, '#fbf6ea'], ['CREAM', 1.2, '#fbf6ea']], {w: 512, h: 640, bg: '#3f8a86', border: '#fbf6ea'}); (m as any).sign2.needsUpdate = true;
    m.help.map = drawPlaque([['TINDAHAN', 1, '#b2391f']], {w: 1024, h: 512, bg: '#f2e3c0', border: '#b2391f'}); m.help.needsUpdate = true; }, [m]);
  return {m, s};
};
type D = ReturnType<typeof useSetData>;

// ---------- food props ----------
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18), sph = new THREE.SphereGeometry(1, 16, 12), plane = new THREE.PlaneGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 16);
/** the hero burger: bun, lettuce, cheese, patty, sesame seeds (sc 1 = 0.2 m wide) */
export const Burger: React.FC<{s: SM; p: V3; sc?: number; ry?: number}> = ({s, p, sc = 1, ry = 0}) => <group position={p} rotation={[0, ry, 0]} scale={sc}>
  <Mm g={cyl} m={s.bun} p={[0, 0.02, 0]} s={[0.1, 0.04, 0.1]} />
  <Mm g={cyl} m={s.patty} p={[0, 0.055, 0]} s={[0.105, 0.03, 0.105]} />
  <Mm m={s.cheese} p={[0, 0.074, 0]} s={[0.15, 0.008, 0.15]} r={[0, 0.6, 0]} sh={false} />
  <Mm g={cyl} m={s.lettuce} p={[0, 0.082, 0]} s={[0.112, 0.012, 0.112]} sh={false} />
  <Mm g={sph} m={s.bunTop} p={[0, 0.088, 0]} s={[0.104, 0.07, 0.104]} />
  {[[0.03, 0.04], [-0.04, 0.02], [0.0, -0.045], [0.05, -0.02], [-0.02, 0.06]].map(([x, z], i) => <Mm key={i} g={sph} m={s.seed} p={[x, 0.148 - (x * x + z * z) * 3, z]} s={[0.009, 0.005, 0.006]} sh={false} />)}
</group>;
const Cone: React.FC<{s: SM; p: V3; sc?: number; flav?: 0 | 1 | 2}> = ({s, p, sc = 1, flav = 0}) => <group position={p} scale={sc}>
  <Mm g={cone} m={s.cone} p={[0, -0.07, 0]} s={[0.045, 0.15, 0.045]} r={[Math.PI, 0, 0]} />
  <Mm g={sph} m={[s.scoopP, s.scoopW, s.scoopC][flav]} p={[0, 0.02, 0]} s={[0.055, 0.05, 0.055]} />
</group>;
const Drumstick: React.FC<{s: SM; p: V3; sc?: number; r?: V3}> = ({s, p, sc = 1, r = [0, 0, 0.5]}) => <group position={p} rotation={r} scale={sc}>
  <Mm g={sph} m={s.chicken} p={[0, 0.0, 0]} s={[0.06, 0.09, 0.06]} /><Mm g={cyl} m={s.bone} p={[0, 0.11, 0]} s={[0.012, 0.07, 0.012]} /><Mm g={sph} m={s.bone} p={[0, 0.15, 0]} s={[0.02, 0.016, 0.02]} />
</group>;
const Spaghetti: React.FC<{s: SM; p: V3; sc?: number}> = ({s, p, sc = 1}) => <group position={p} scale={sc}>
  <Mm g={cyl} m={s.plate} p={[0, 0.01, 0]} s={[0.17, 0.02, 0.17]} /><Mm g={sph} m={s.pasta} p={[0, 0.03, 0]} s={[0.12, 0.04, 0.12]} />
  <Mm g={sph} m={s.sauce} p={[0, 0.055, 0]} s={[0.09, 0.03, 0.09]} />
  {[[0.03, 0.02], [-0.04, 0.0], [0.0, -0.04], [0.05, -0.03]].map(([x, z], i) => <Mm key={i} g={cyl} m={s.hotdog} p={[x, 0.08, z]} s={[0.018, 0.01, 0.018]} sh={false} />)}
</group>;
const Plate: React.FC<{s: SM; p: V3}> = ({s, p}) => <Mm g={cyl} m={s.plate} p={[p[0], p[1] + 0.01, p[2]]} s={[0.16, 0.02, 0.16]} />;
const Tub: React.FC<{s: SM; p: V3; top: THREE.Material}> = ({s, p, top}) => <group position={p}>
  <Mm g={cyl} m={s.tub} p={[0, 0.09, 0]} s={[0.16, 0.18, 0.16]} /><Mm g={sph} m={top} p={[0, 0.18, 0]} s={[0.15, 0.05, 0.15]} />
  <Mm g={cyl} m={s.steel} p={[0.05, 0.24, 0.02]} s={[0.008, 0.16, 0.008]} r={[0, 0, 0.4]} sh={false} /></group>;

// ---------- set pieces ----------
const Parlor: React.FC<{d: D; st: Stage; t: number}> = ({d, st, t}) => { const s = d.s, top = COUNTER_S[1], party = st.extra.includes('party');
  return <group>
    <Room r={PARLOR} /><Ceiling r={PARLOR} col="#f8e8dc" />
    <Desk p={COUNTER} s={COUNTER_S} top="#fbf6ea" leg={RED} front />
    {/* ice cream side: three tubs + a cone stand */}
    <Tub s={s} p={TUBS[0]} top={s.scoopP} /><Tub s={s} p={TUBS[1]} top={s.scoopW} /><Tub s={s} p={TUBS[2]} top={s.scoopC} />
    {[0, 1, 2].map((i) => <Cone key={i} s={s} p={[-14.2 + i * 0.09, top + 0.17, -12.35]} sc={0.8} flav={i as 0 | 1 | 2} />)}
    {/* burger side: a griddle; burgers stacked once the menu has them */}
    <group position={GRILL}><Mm m={s.black} p={[0, 0.04, 0]} s={[0.7, 0.08, 0.45]} /><Mm m={s.steel} p={[0, 0.085, 0]} s={[0.64, 0.01, 0.4]} sh={false} /></group>
    {st.menu >= 3 && [0, 1, 2].map((i) => <Burger key={i} s={s} p={[GRILL[0] - 0.18 + i * 0.18, GRILL[1] + 0.09, GRILL[2] + (i % 2) * 0.06]} sc={0.8} />)}
    {st.menu >= 2 && <group position={[-11.75, top, -12.0]}><Plate s={s} p={[0, 0, 0]} /><Mm m={s.bun} p={[0, 0.05, 0]} s={[0.18, 0.05, 0.09]} r={[0, 0.3, 0]} /></group>}
    {/* menu board (grows) + calendar on the back wall */}
    <Board p={MENU} w={2.6} h={1.46} t={s.menu[Math.max(0, Math.min(2, st.menu - 1))]} frame="#6e3b22" />
    <Board p={CAL} w={0.6} h={0.75} t={s.cal[st.cal] ?? s.cal[1975]} frame={RED} />
    {/* stools in front of the counter */}
    {[-14.9, -9.1].map((x) => <group key={x} position={[x, 0, -11.2]}><Mm g={cyl} m={s.red} p={[0, 0.68, 0]} s={[0.2, 0.06, 0.2]} /><Mm g={cyl} m={s.steel} p={[0, 0.33, 0]} s={[0.03, 0.66, 0.03]} /></group>)}
    <pointLight position={[-12, 2.9, -9.5]} intensity={6} distance={10} decay={1.4} color="#ffe2b8" />
    {party && <group>
      <Bunting a={[-15.9, 2.95, -14.4]} b={[-8.1, 2.95, -6.5]} n={30} sag={0.5} wind={t * 2} />
      <Bunting a={[-8.1, 2.95, -14.4]} b={[-15.9, 2.95, -6.5]} n={30} sag={0.5} wind={t * 2 + 1} cols={['#f2b234', '#5b7fb5', RED, '#f4ead6']} />
      {[[-15.4, -7.1], [-15.5, -13.7], [-8.6, -13.7], [-8.5, -7.3]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
        {[0, 1, 2].map((k) => <group key={k}><Mm g={sph} m={s.balloon[(i + k) % 4]} p={[(k - 1) * 0.22, 2.0 + (k % 2) * 0.25 + Math.sin(t * 2 + i + k) * 0.03, (k % 2) * 0.1]} s={[0.17, 0.21, 0.17]} />
          <Mm g={cyl} m={tm(INK)} p={[(k - 1) * 0.11, 0.95 + (k % 2) * 0.12, 0]} s={[0.004, 1.9, 0.004]} sh={false} /></group>)}</group>)}
      <Desk p={PARTY_T} s={PARTY_S} cloth="#fbf6ea" top="#7a3b22" />
      <group position={[PARTY_T[0], PARTY_S[1], PARTY_T[2]]}>
        <Mm g={cyl} m={s.cake} p={[0.25, 0.1, -0.05]} s={[0.17, 0.2, 0.17]} /><Mm g={cyl} m={s.cakeTop} p={[0.25, 0.21, -0.05]} s={[0.175, 0.03, 0.175]} />
        {[-0.05, 0.0, 0.05].map((x, i) => <Mm key={i} g={cyl} m={s.balloon[i]} p={[0.25 + x, 0.27, -0.05]} s={[0.008, 0.08, 0.008]} sh={false} />)}
        <Plate s={s} p={[-0.45, 0, 0.1]} /><Drumstick s={s} p={[-0.45, 0.06, 0.1]} r={[Math.PI / 2, 0, 0.4]} sc={0.9} />
        <Spaghetti s={s} p={[0.85, 0, 0.1]} sc={0.9} /><Burger s={s} p={[-0.15, 0.0, 0.18]} sc={0.8} />
      </group>
      {/* the ice cream cup: slides away on the last "ayaw" */}
      <group position={[CUP_P[0] + 0.45 * ease(st.cup), CUP_P[1], CUP_P[2] + 0.22 - 0.12 * ease(st.cup)]} scale={1.6}><Mm g={cyl} m={s.tub} p={[0, 0.05, 0]} s={[0.06, 0.1, 0.06]} /><Mm g={sph} m={s.scoopP} p={[0, 0.11, 0]} s={[0.06, 0.045, 0.06]} /></group>
    </group>}
  </group>; };

/** the shop sign: the franchise sign drops out of frame on "binitawan", his own name pops up on "Jollibee" */
const ShopSign: React.FC<{d: D; st: Stage; t: number}> = ({d, st, t}) => { const s = d.s, tOff = safeT('drop', 'binitawan'), tOn = safeT('drop', 'Jollibee.') - 0.1;
  const u = st.sign >= 1 ? cl((t - tOff) / 0.5) : 0, fall = ease(u), k = st.sign >= 2 ? pop(cl((t - tOn) / 0.3)) : 0;
  return <group>
    {st.sign < 2 && u < 1 && <group position={[SHOP_SIGN[0] + fall * 0.2, SHOP_SIGN[1] - fall * 2.6, SHOP_SIGN[2] + 0.04 + fall * 0.3]} rotation={[0, 0, fall * 0.5]}><Mm m={s.oldSign} p={[0, 0, 0]} s={[3.6, 0.9, 0.05]} /></group>}
    {st.sign >= 2 && <group position={[SHOP_SIGN[0], SHOP_SIGN[1], SHOP_SIGN[2] + 0.04]} scale={k}><Mm m={s.newSign} p={[0, 0, 0]} s={[3.6, 0.9, 0.05]} /></group>}
  </group>; };
/** ceiling plane over an open-front room (no shadow: the room keeps its daylight) */
const Ceiling: React.FC<{r: {x0: number; x1: number; z0: number; z1: number; h?: number}; col: string}> = ({r, col}) =>
  <Mm g={plane} m={tm(col)} p={[(r.x0 + r.x1) / 2, (r.h ?? 3.2) - 0.01, (r.z0 + r.z1) / 2]} s={[r.x1 - r.x0 + 0.3, r.z1 - r.z0, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />;
const safeT = (shot: string, w: string) => { try { return T(shot, w); } catch { return 0; } };
const RivalSign: React.FC<{d: D; k: number}> = ({d, k}) => k <= 0.001 ? null :
  <group position={RIVAL_SIGN} rotation={[0, Math.PI, 0]} scale={pop(k)}><Mm m={tm('#2b2430')} p={[0, 0, -0.02]} s={[3.85, 1.02, 0.05]} /><Mm m={d.s.rivalSign} p={[0, 0, 0]} s={[3.6, 0.9, 0.05]} /></group>;

const Diner: React.FC<{d: D; st: Stage}> = ({d, st}) => { const s = d.s, top = DTABLE_S[1], held = st.held.some((h) => h.item === 'burger');
  return <group>
    <Room r={DINER} /><Ceiling r={DINER} col="#e8f0f2" />
    <Desk p={DTABLE} s={DTABLE_S} top={RED} leg="#3a3a48" />
    <Chair p={[DSEAT[0], 0, DSEAT[2] - 0.05]} col={RED} />
    <Plate s={s} p={[DTABLE[0] + 0.35, top, DTABLE[2] + 0.1]} />{!held && <Burger s={s} p={[DTABLE[0] + 0.35, top + 0.02, DTABLE[2] + 0.1]} sc={0.8} />}
    <Mm g={cyl} m={s.bottle} p={[DTABLE[0] - 0.45, top + 0.09, DTABLE[2] - 0.15]} s={[0.035, 0.18, 0.035]} />
    <Board p={[9.3, 2.35, DINER.z0 + 0.05]} w={1.5} h={0.47} t={s.usa} frame="#fbf6ea" />
    <Board p={[12.4, 2.35, DINER.z0 + 0.05]} w={1.6} h={0.62} t={s.diner} frame={RED} />
    {/* lunch counter + stools along the right wall */}
    <Desk p={[14.3, 0, -7.2]} s={[0.8, 1.0, 3.6]} top="#fbf6ea" leg="#2a5f9a" />
    {[-8.4, -7.2, -6.0].map((z) => <group key={z} position={[13.55, 0, z]}><Mm g={cyl} m={s.red} p={[0, 0.7, 0]} s={[0.18, 0.06, 0.18]} /><Mm g={cyl} m={s.steel} p={[0, 0.34, 0]} s={[0.03, 0.68, 0.03]} /></group>)}
    <pointLight position={[11.1, 2.9, -6.5]} intensity={7} distance={11} decay={1.4} color="#ffeccc" />
  </group>; };

const Kitchen: React.FC<{d: D; st: Stage; t: number}> = ({d, st, t}) => { const s = d.s, top = KCOUNTER_S[1], tD = (i: number) => i === 0 ? -1 : safeT('taste', i === 1 ? 'manok' : 'spaghetti.') - 0.1;
  const ang = st.sauce <= 0 ? 0 : st.sauce < 0.3 ? 2.2 * ease(st.sauce / 0.3) : st.sauce < 0.75 ? 2.2 : 2.2 * (1 - ease((st.sauce - 0.75) / 0.25)), pour = st.sauce > 0.28 && st.sauce < 0.78;
  return <group>
    <Room r={KITCHEN} /><Ceiling r={KITCHEN} col="#f8eed8" />
    <Desk p={KCOUNTER} s={KCOUNTER_S} top="#f4ecd8" leg="#7a3b22" front />
    {/* stove + pan */}
    <group position={STOVE}><Mm m={s.black} p={[0, 0.05, 0]} s={[0.8, 0.1, 0.6]} />{[-0.18, 0.18].map((x) => <Mm key={x} g={cyl} m={s.steel} p={[x, 0.11, 0]} s={[0.12, 0.02, 0.12]} sh={false} />)}
      <Mm g={cyl} m={s.black} p={[-0.18, 0.15, 0]} s={[0.17, 0.05, 0.17]} /><Mm m={s.black} p={[-0.45, 0.16, 0]} s={[0.25, 0.025, 0.04]} /><Mm g={cyl} m={s.patty} p={[-0.18, 0.18, 0]} s={[0.1, 0.02, 0.1]} sh={false} /></group>
    {/* the three dishes pop in: burger, chicken, spaghetti */}
    {[0, 1, 2].map((i) => { if (st.dishes <= i) return null; const k = (i === 0 ? 1 : pop(cl((t - tD(i)) / 0.3))) * (i === 0 ? 1 : 1.45), p = DISH[i];   // chicken + spaghetti read bigger (v1 sheet: too small)
      return <group key={i} position={[p[0], p[1], p[2]]} scale={k}><Plate s={s} p={[0, 0, 0]} />
        {i === 0 && <Burger s={s} p={[0, 0.02, 0]} sc={1.2} />}{i === 1 && <><Drumstick s={s} p={[-0.04, 0.07, 0]} r={[Math.PI / 2, 0, 0.5]} /><Drumstick s={s} p={[0.06, 0.07, 0.03]} r={[Math.PI / 2, 0, -0.4]} /></>}
        {i === 2 && <Spaghetti s={s} p={[0, 0, 0]} sc={1.1} />}</group>; })}
    {/* the sweeter sauce: the bottle tips over the burger and pours on "matamis" */}
    <group position={[DISH[0][0] + 0.1, top + 0.36, DISH[0][2]]} rotation={[0, 0, ang]} scale={0.75}><Mm g={cyl} m={s.bottle} p={[0, -0.06, 0]} s={[0.04, 0.16, 0.04]} /><Mm g={cyl} m={tm('#fbf6ea')} p={[0, 0.04, 0]} s={[0.015, 0.05, 0.015]} /></group>
    {pour && <Mm g={cyl} m={s.sauce} p={[DISH[0][0] + 0.02, top + 0.24, DISH[0][2]]} s={[0.006, 0.18, 0.006]} sh={false} />}
    <Board p={[13.6, 2.0, KITCHEN.z0 + 0.05]} w={0.75} h={0.94} t={s.recipe} frame="#8a6a48" />
    {/* shelf with jars on the back wall */}
    <Mm m={s.wood} p={[9.6, 1.85, KITCHEN.z0 + 0.2]} s={[1.6, 0.05, 0.3]} />
    {[0, 1, 2, 3].map((i) => <Mm key={i} g={cyl} m={tm(['#c8302a', '#f2b234', '#3f9a8c', '#e8a04a'][i])} p={[9.0 + i * 0.38, 1.98, KITCHEN.z0 + 0.2]} s={[0.07, 0.2, 0.07]} />)}
  </group>; };

// ---------- the set ----------
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => { const t = f / 30;
  return (<>
    <Set m={d.m} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    <ShopSign d={d} st={st} t={t} /><RivalSign d={d} k={st.rival} />
    <Parlor d={d} st={st} t={t} />
    <Diner d={d} st={st} />
    <Kitchen d={d} st={st} t={t} />
  </>);
};
/** hand-held props: follow the rig hands (charPts) every frame */
export const SetAfter: React.FC<P> = ({d, f, st, cam, vel}) => <>
  {st.held.map((h, k) => { const i = st.people.findIndex((p) => p.who === h.who); if (i < 0) return null; const q = charPts(st.people[i], f, cam, vel[i]);
    const toCam = cam.clone().sub(q.hips).setY(0).normalize(), ry = Math.atan2(toCam.x, toCam.z), s = d.s;
    if (h.item === 'cone') { const c = q.handR.clone().addScaledVector(toCam, 0.05); return <Cone key={k} s={s} p={[c.x, c.y + 0.08, c.z]} sc={1.1} />; }
    if (h.item === 'drumstick') { const c = q.handR.clone().addScaledVector(toCam, 0.05); return <Drumstick key={k} s={s} p={[c.x, c.y + 0.03, c.z]} r={[0, ry, 0.35]} sc={1.1} />; }
    if (h.item === 'burger' || h.item === 'notebook') { const c = q.handR.clone().lerp(q.handL, 0.5).addScaledVector(toCam, 0.06);
      if (h.item === 'burger') return <Burger key={k} s={s} p={[c.x, c.y - 0.03, c.z]} sc={1.0} ry={ry} />;
      return <group key={k} position={[c.x, c.y + 0.04, c.z]} rotation={[-0.6, ry, 0]}><Mm g={plane} m={s.notebook} p={[0, 0, 0]} s={[0.2, 0.25, 1]} /></group>; }
    if (h.item === 'paper') { const c = q.hips.clone().lerp(q.shoulders, 0.5).addScaledVector(toCam, 0.1), top = q.chin.y - 0.03, hh = Math.min(0.6, (top - q.hips.y + 0.12)), ww = hh * 0.8;   // paper hangs below the chin, never over the face
      return <group key={k} position={[c.x, top - hh / 2, c.z]} rotation={[0, ry, 0]}><Mm g={plane} m={s.paper} p={[0, 0, 0]} s={[ww, hh, 1]} /></group>; }
    return null; })}
</>;
export {TextCard};
