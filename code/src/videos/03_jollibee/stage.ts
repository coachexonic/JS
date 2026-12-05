// 03_jollibee staging: who / what is where per frame. Identity timeline (old frame = real frame), so t = f / 30 = voice seconds.
// People who appear mid-shot are pushed LAST (velocities() pairs people by index with the neighbouring frame).
import {TOTAL, shotAt, T, cl, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {Tod} from '../../engine/look/look';
import {TONY_C, TONY_F, CUST, LINE_B, LINE_I, MENU, CAL, PARTY_T, DSEAT, DTABLE, TONY_K, DISH, RIVAL_SIGN} from './layout';
export {TOTAL, shotAt};
export type Held = {who: string; item: 'cone' | 'burger' | 'paper' | 'drumstick' | 'suitcase' | 'notebook'};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  held: Held[]; menu: number; cal: number; sign: number; rival: number; dishes: number; sauce: number; line: number; cup: number; tod?: Tod};
const F = (s: number) => Math.round(s * 30);
/** action list in REAL seconds (absolute) -> seq() in local frames of the current shot */
const at = (lf: number, t0: number, list: [number, ActName, Expr?][]) => seq(lf, list.map(([s, a, e]) => [F(s - t0), a, e] as [number, ActName, Expr?]));
const PARKED: CarP[] = [{p: [-6.6, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [12.5, 0, 9.45], ry: Math.PI, col: '#c8432a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#c9a24a'},
  {p: [8.5, 0, 16.95], ry: 0, col: '#3f6a4a'}, {p: [-27.5, 0, 9.45], ry: Math.PI, col: '#5a3a5a'}, {p: [-40.0, 0, 16.95], ry: 0, col: '#7a2f2a'}];
const lerp = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u];
const TONY: V3 = [0.95, 0, 5.75];           // in front of the shop (street beats)
const MENU_G: V3 = [MENU[0], MENU[1], MENU[2]];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, t = f / 30, t0 = t - lf / 30, P: PersonP[] = [], H: Held[] = [], X: string[] = [];
  let menu = ['hook', 'ask', 'parlor', 'add'].includes(s.name) ? 1 : 3, cal = ['hook', 'ask', 'parlor', 'add', 'drop'].includes(s.name) ? 1975 : 1981, sign = 0, rival = 0, dishes = 0, sauce = 0, line = 0, cup = 0, clock = 10.0 + t / 600;
  switch (s.name) {
    case 'hook': case 'ask': {   // the parlor: Tony offers ice cream, the customers want something else
      const ask = s.name === 'ask';
      const tNo = T('hook', 'ayaw');
      P.push({who: 'tony', p: ask ? TONY_C : TONY_F, ...at(lf, t0, ask ? [[t0, 'think', 'worried']] : [[t0, 'present', 'grin'], [tNo + 0.5, 'shrug', 'worried']]), gaze: 'cam'});
      if (!ask) H.push({who: 'tony', item: 'cone'});
      const who = ['kid', 'tito', 'tita'] as const;
      if (!ask) who.forEach((w, i) => P.push({who: w, p: CUST[i], ...at(lf, t0, [[t0, 'idle', 'happy'], [tNo + i * 0.25, 'cross', i === 1 ? 'smug' : 'angry']]), gaze: [TONY_F[0], 1.4, TONY_F[2]]}));
      else {
        const tS = T('ask', 'sandwich.'), tM = T('ask', 'Mainit'), tH = T('ask', 'Hamburger.');
        const ts = [tS, tM, tH];
        who.forEach((w, i) => P.push({who: w, p: CUST[i], ...at(lf, t0, [[t0, 'idle', 'neutral'], [ts[i] - 0.15, 'point', 'grin']]), talk: t > ts[i] - 0.1 && t < ts[i] + 0.7, gaze: t > ts[i] - 0.15 ? MENU_G : [TONY_C[0], 1.4, TONY_C[2]]}));
      }
      break;
    }
    case 'parlor': {   // Cubao, 1975: Tony outside his new franchise
      P.push({who: 'tony', p: TONY, ...at(lf, t0, [[t0, 'wave', 'happy'], [T('parlor', 'bumili') - 0.2, 'present', 'proud']]), gaze: 'cam'});
      P.push({who: 'youngwoman', p: lerp([-3.6, 0, 6.6], [-1.6, 0, 6.3], cl(lf / 60)), act: lf < 60 ? 'walk' : 'idle', expr: 'happy', dir: 1, view: lf < 60 ? 'side' : 'front'});
      break;
    }
    case 'add': {   // the menu grows; the burger queue grows; the ice cream queue stays one person
      const tS = T('add', 'sandwich.'), tH = T('add', 'hamburger.'), tP = T('add', 'pila');
      menu = t >= tH ? 3 : t >= tS ? 2 : 1;
      line = cl((t - (tH + 0.2)) / 2.2);
      P.push({who: 'tony', p: [-11.3, 0, -13.05], ...at(lf, t0, [[t0, 'present', 'happy'], [tH, 'hold', 'grin'], [tP, 'proud', 'proud']]), gaze: t < tP ? MENU_G : 'cam'});
      if (t >= tH) H.push({who: 'tony', item: 'burger'});
      P.push({who: 'grandma', p: LINE_I, ...at(lf, t0, [[t0, 'idle', 'neutral'], [tP + 0.6, 'tired', 'tired']]), gaze: [-10.55, 1.2, -9.5]});
      const crowd = ['student', 'youngwoman', 'band1', 'tita', 'kid'] as const;
      crowd.forEach((w, i) => { const tIn = tH + 0.2 + i * 0.5; if (t < tIn) return;
        const u = cl((t - tIn) / 0.7), to = LINE_B[i], from: V3 = [to[0] + 0.4, 0, -5.5];
        P.push({who: w, p: lerp(from, to, u), act: u < 1 ? 'walk' : 'idle', expr: 'happy', view: u < 1 ? 'back' : 'front', gaze: u < 1 ? undefined : [-10.6, 1.6, -12.3]}); });
      break;
    }
    case 'drop': {   // the franchise sign comes down, his own name goes up
      sign = t >= T('drop', 'Jollibee.') - 0.1 ? 2 : t >= T('drop', 'binitawan') ? 1 : 0;
      P.push({who: 'tony', p: TONY, ...at(lf, t0, [[t0, 'point', 'happy'], [T('drop', 'Jollibee.') - 0.1, 'eureka', 'grin']]), pointUp: true, gaze: t < T('drop', 'Jollibee.') - 0.1 ? [0, 3.7, 4.3] : 'cam'});
      P.push({who: 'kid', p: [-1.3, 0, 6.2], ...at(lf, t0, [[t0, 'idle', 'happy'], [T('drop', 'Jollibee.'), 'cheer', 'grin']]), gaze: [0, 3.7, 4.3]});
      P.push({who: 'tita', p: [2.6, 0, 6.5], ...at(lf, t0, [[t0, 'idle', 'happy'], [T('drop', 'Jollibee.') + 0.15, 'cheer', 'grin']]), gaze: [0, 3.7, 4.3]});
      break;
    }
    case 'mcdo': {   // three years pass on the calendar; across the street the rival opens
      const tA = T('mcdo', 'dumating'), y = T('mcdo', 'tatlong');
      cal = t < y ? 1978 : t < y + 0.35 ? 1979 : t < y + 0.7 ? 1980 : 1981;
      sign = 2;
      rival = t >= T('mcdo', "McDonald's.") - 0.15 ? cl((t - T('mcdo', "McDonald's.") + 0.15) / 0.3) : 0;
      if (t < tA) P.push({who: 'tony', p: TONY_C, ...at(lf, t0, [[t0, 'idle', 'happy']]), gaze: [CAL[0], CAL[1], CAL[2]]});
      else {
        const g: V3 = [RIVAL_SIGN[0], 2.4, RIVAL_SIGN[2]];
        P.push({who: 'tony', p: TONY, ...at(lf, t0, [[tA, 'idle', 'surprised'], [T('mcdo', 'Cubao.'), 'tired', 'worried']]), gaze: g});
        P.push({who: 'tito', p: [-1.6, 0, 6.4], ...at(lf, t0, [[tA, 'lookSide', 'surprised']]), gaze: g});
        P.push({who: 'kid', p: [2.6, 0, 6.6], ...at(lf, t0, [[tA, 'idle', 'shock']]), gaze: g});
      }
      break;
    }
    case 'sell': {   // the quiet parlor: friends say sell
      const tI = T('sell', 'Ibenta');
      P.push({who: 'tony', p: TONY_C, ...at(lf, t0, [[t0, 'slump', 'sad']]), gaze: [-12.6, 1.5, -10.9]});
      P.push({who: 'tito', p: [-13.3, 0, -10.85], ...at(lf, t0, [[t0, 'idle', 'worried'], [tI - 0.15, 'talk', 'worried']]), talk: t > tI - 0.1, gaze: [TONY_C[0], 1.5, TONY_C[2]]});
      P.push({who: 'band1', p: [-10.6, 0, -10.8], ...at(lf, t0, [[t0, 'shrug', 'worried']]), gaze: [TONY_C[0], 1.5, TONY_C[2]]});
      break;
    }
    case 'study': {   // "no" in the parlor, then the US diner: notebook out
      const tL = T('study', 'Lumipad');
      if (t < tL) P.push({who: 'tony', p: TONY_C, ...at(lf, t0, [[t0, 'cross', 'angry']]), gaze: 'cam'});
      else { P.push({who: 'tony', p: DSEAT, sit: true, ...at(lf, t0, [[tL, 'think', 'neutral'], [T('study', 'pag-aralan'), 'hold', 'smirk']]), gaze: [DTABLE[0], 0.8, DTABLE[2]]});
        if (t >= T('study', 'pag-aralan')) H.push({who: 'tony', item: 'notebook'});
        P.push({who: 'youngwoman', p: [13.3, 0, -7.9], ...at(lf, t0, [[tL, 'idle', 'happy']]), gaze: [DSEAT[0], 1.2, DSEAT[2]]}); }
      break;
    }
    case 'notice': {   // the bite: American taste
      const tH = T('notice', 'Hindi');
      P.push({who: 'tony', p: DSEAT, sit: true, ...at(lf, t0, [[t0, 'hold', 'neutral'], [T('notice', 'lasa'), 'hold', 'surprised'], [tH, 'hold', 'tired']]), talk: t > T('notice', 'lasa') - 0.3 && t < tH, gaze: t < tH ? undefined : 'cam'});
      H.push({who: 'tony', item: 'burger'});
      P.push({who: 'youngwoman', p: [13.3, 0, -7.9], ...at(lf, t0, [[t0, 'idle', 'happy']]), gaze: [DSEAT[0], 1.2, DSEAT[2]]});
      break;
    }
    case 'taste': {   // the kitchen: sweeter sauce, then chicken, then spaghetti
      const tM = T('taste', 'matamis.'), tC = T('taste', 'manok'), tSp = T('taste', 'spaghetti.');
      dishes = t >= tSp - 0.1 ? 3 : t >= tC - 0.1 ? 2 : 1;
      sauce = cl((t - (tM - 0.5)) / 1.3);
      P.push({who: 'tony', p: TONY_K, ...at(lf, t0, [[t0, 'present', 'happy'], [tM - 0.4, 'point', 'grin'], [tC - 0.1, 'present', 'happy'], [tSp, 'eureka', 'grin']]),
        gaze: t < tC - 0.1 ? [DISH[0][0], 1.0, DISH[0][2]] : t < tSp ? [DISH[1][0], 1.0, DISH[1][2]] : 'cam'});
      break;
    }
    case 'win': {   // golden street: the long line at Jollibee + the headline
      sign = 2; rival = 1; clock = 17.4;
      P.push({who: 'paperboy', p: [-2.6, 0, 6.5], ...at(lf, t0, [[t0, 'hold', 'grin']]), talk: true, gaze: 'cam'}); H.push({who: 'paperboy', item: 'paper'});
      P.push({who: 'tony', p: [-0.9, 0, 5.15], ...at(lf, t0, [[t0, 'proud', 'proud']]), gaze: 'cam'});
      const q = ['student', 'youngwoman', 'band1', 'tita', 'tito', 'grandma', 'band2'] as const;
      q.forEach((w, i) => P.push({who: w, p: [1.0 + i * 0.85, 0, 5.15 + (i % 2) * 0.12], act: 'idle', expr: 'happy', gaze: [0, 1.4, 4.2]}));
      break;
    }
    case 'end': {   // the birthday party in the parlor: the kid pushes the ice cream away
      const tA = T('end', 'ayaw'), tAl = T('end', 'alalahanin');
      cup = cl((t - tA) / 0.35);
      X.push('party');
      P.push({who: 'kid', p: [-12.95, 0, -9.05], ...at(lf, t0, [[t0, 'cheer', 'grin'], [tAl, 'idle', 'happy'], [tA - 0.1, 'push', 'angry'], [tA + 0.8, 'hold', 'grin']]), gaze: t < tA + 0.8 ? [-12.2, 0.85, -9.2] : 'cam'});
      if (t >= tA + 0.8) H.push({who: 'kid', item: 'drumstick'});
      P.push({who: 'tito', p: [PARTY_T[0] - 0.6, 0, -9.95], ...at(lf, t0, [[t0, 'cheer', 'grin']]), gaze: [-12.95, 1.0, -9.05]});
      P.push({who: 'tita', p: [PARTY_T[0] + 0.3, 0, -9.95], ...at(lf, t0, [[t0, 'bounce', 'happy']]), gaze: [-12.95, 1.0, -9.05]});
      P.push({who: 'grandma', p: [PARTY_T[0] + 1.15, 0, -9.9], ...at(lf, t0, [[t0, 'idle', 'happy'], [tA + 0.2, 'shrug', 'smug']]), gaze: [-12.95, 1.0, -9.05]});
      P.push({who: 'tony', p: [-9.4, 0, -11.5], ...at(lf, t0, [[t0, 'proud', 'proud']]), gaze: 'cam'});
      menu = 3;
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: X, cars: PARKED, meters: [], things: {}, clock, nStoryCars: PARKED.length, held: H, menu, cal, sign, rival, dishes, sauce, line, cup};
}
