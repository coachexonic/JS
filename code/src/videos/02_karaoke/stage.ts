// 02_karaoke staging: who / what is where per frame. Identity timeline (old frame = real frame), so t = f / 30 = voice seconds.
import {TOTAL, shotAt, T, cl, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {Tod} from '../../engine/look/look';
import {FIESTA, CHAIRS, DESK_R, TABLE_R, TABLE_X, BENCH, KOBE} from './layout';
export {TOTAL, shotAt};
export type Held = {who: string; item: 'mic' | 'paper' | 'drum' | 'guitar' | 'trumpet'};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  held: Held[]; label: number; voice: number; tod?: Tod};
const F = (s: number) => Math.round(s * 30);
/** action list in REAL seconds (absolute) -> seq() in local frames of the current shot */
const at = (lf: number, t0: number, list: [number, ActName, Expr?][]) => seq(lf, list.map(([s, a, e]) => [F(s - t0), a, e] as [number, ActName, Expr?]));
const PARKED: CarP[] = [{p: [-2.6, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [30.5, 0, 9.45], ry: Math.PI, col: '#a8443a'}, {p: [8.5, 0, 16.95], ry: 0, col: '#c9a24a'},
  {p: [36.0, 0, 16.95], ry: 0, col: '#3f6a4a'}, {p: [-27.5, 0, 9.45], ry: Math.PI, col: '#5a3a5a'}, {p: [-40.0, 0, 16.95], ry: 0, col: '#7a2f2a'}];
const lerp = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u];
const seat = (c: V3): V3 => [c[0], 0, c[2] + 0.06];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, t = f / 30, t0 = t - lf / 30, P: PersonP[] = [], H: Held[] = [], X: string[] = [];
  let label = 0, voice = 0, clock = 9.2 + t / 600;
  switch (s.name) {
    case 'hook': case 'end': {   // the fiesta: tito won't let go of the mic
      clock = 17.6; X.push('fiestaNotes');
      const end = s.name === 'end';
      P.push({who: 'tito', p: [17.9, 0, 11.25], ...at(lf, t0, [[t0, 'sing', 'grin']]), talk: true, gaze: 'cam'}); H.push({who: 'tito', item: 'mic'});
      if (!end) {
        P.push({who: 'tita', p: [20.1, 0, 9.35], ...at(lf, t0, [[t0, 'bounce', 'happy']])});
        P.push({who: 'grandma', p: [19.15, 0, 9.35], ...at(lf, t0, [[t0, 'idle', 'happy']])});
        P.push({who: 'kid', p: [20.9, 0, 11.05], ...at(lf, t0, [[t0, 'bounce', 'grin']])});
      } else {
        const tMic = T('end', 'mic,');
        P.push({who: 'tita', p: [18.85, 0, 11.5], ...at(lf, t0, [[t0, 'talk', 'worried'], [tMic - 0.2, 'point', 'angry']]), talk: t < tMic + 1.2, gaze: [17.9, 1.4, 11.25]});
        P.push({who: 'grandma', p: [19.9, 0, 9.35], ...at(lf, t0, [[t0, 'cross', 'smug']])});
        P.push({who: 'kid', p: [16.4, 0, 11.45], ...at(lf, t0, [[t0, 'think', 'tired'], [T('end', 'music') - 0.1, 'shrug', 'tired']])});
      }
      break;
    }
    case 'school': {   // outside the singing school
      const u = cl(lf / 70);
      P.push({who: 'roberto', p: [6.7, 0, 5.25], ...at(lf, t0, [[t0, 'wave', 'happy'], [t0 + 1.4, 'present', 'happy']]), gaze: 'cam'});
      P.push({who: 'student', p: lerp([3.0, 0, 6.55], [5.4, 0, 6.15], u), act: u < 1 ? 'walk' : 'idle', expr: 'happy', dir: 1, view: u < 1 ? 'side' : 'front'});
      P.push({who: 'youngwoman', p: lerp([2.1, 0, 6.95], [4.6, 0, 6.6], u), act: u < 1 ? 'walk' : 'idle', expr: 'happy', dir: 1, view: u < 1 ? 'side' : 'front'});
      break;
    }
    case 'band': {   // classroom: the band does not fit through the door
      const tB = T('band', 'kasya');   // v6: band stuck in the door on "kasya" (was "banda": only 0.3 s on screen)
      P.push({who: 'roberto', p: [-13.15, 0, -10.25], ...at(lf, t0, [[t0, 'talk', 'happy'], [tB, 'shrug', 'worried']]), talk: t < tB});
      P.push({who: 'student', p: seat(CHAIRS[1]), sit: true, ...at(lf, t0, [[t0, 'idle', 'happy'], [tB + 0.3, 'idle', 'surprised']]), gaze: t > tB ? [-7.8, 1.2, -6.0] : undefined});
      P.push({who: 'youngwoman', p: seat(CHAIRS[2]), sit: true, ...at(lf, t0, [[t0, 'idle', 'happy'], [tB + 0.3, 'idle', 'shock']]), gaze: t > tB ? [-7.8, 1.2, -6.0] : undefined});
      if (t >= tB - 0.4) {
        const sq = Math.sin(t * 9) * 0.03;
        P.push({who: 'band1', p: [-7.86 + sq, 0, -6.0], ...at(lf, t0, [[tB - 0.4, 'hold', 'worried']]), sweat: true, gaze: 'cam'}); H.push({who: 'band1', item: 'drum'});
        P.push({who: 'band2', p: [-7.2, 0, -6.75], ...at(lf, t0, [[tB - 0.4, 'hold', 'tired']])}); H.push({who: 'band2', item: 'guitar'});
        P.push({who: 'man', p: [-7.2, 0, -5.7], ...at(lf, t0, [[tB - 0.4, 'push', 'angry']])}); H.push({who: 'man', item: 'trumpet'});
      }
      break;
    }
    case 'box': case 'name': {   // workshop: build the box, music on, voice out, the student sings
      const tPlay = T('box', 'Patugtugin'), tOut = T('box', 'Alisin'), tSing = T('box', 'estudyante'), tName = T('name', 'Sing-Along');
      if (t >= tPlay) X.push('shopNotes');
      voice = t >= tOut ? cl((t - tOut) / 1.4) : 0; if (voice >= 1) voice = 0;
      label = t >= tName - 0.1 ? cl((t - tName + 0.1) / 0.3) : 0;
      clock = 9.5;
      P.push({who: 'roberto', p: [10.4, 0, -0.32], ...at(lf, t0, [[T('box', 'Kaya'), 'present', 'happy'], [tPlay, 'point', 'happy'], [tSing, 'proud', 'proud'], [tName, 'eureka', 'grin']]), gaze: t < tSing ? [11.0, 1.1, -0.95] : 'cam'});
      P.push({who: 'student', p: [11.75, 0, -0.3], ...at(lf, t0, [[T('box', 'Kaya'), 'idle', 'happy'], [tSing - 0.2, 'sing', 'grin'], [tName, 'cheer', 'grin']]), talk: t > tSing && t < tName, gaze: t < tSing ? [11.0, 1.1, -0.95] : 'cam'});
      if (t >= tSing - 0.2 && t < tName) H.push({who: 'student', item: 'mic'});
      break;
    }
    case 'grow': {   // one student -> the whole class -> every party in the country (evening street)
      const tClass = T('grow', 'buong');
      {
        P.push({who: 'student', p: [-9.6, 0, -6.0], ...at(lf, t0, [[t0, 'sing', 'grin']]), talk: true, gaze: 'cam'}); H.push({who: 'student', item: 'mic'});
        const cls: [string, V3][] = [['youngwoman', seat(CHAIRS[0])], ['kid', seat(CHAIRS[2])], ['band2', seat(CHAIRS[3])], ['paperboy', seat(CHAIRS[5])]];
        cls.forEach(([w, p], i) => P.push({who: w as any, p, sit: true, ...at(lf, t0, [[t0, 'idle', 'happy'], [tClass + i * 0.12, 'cheer', 'grin']]), talk: t > tClass}));
        P.push({who: 'roberto', p: [-14.6, 0, -9.9], ...at(lf, t0, [[t0, 'idle', 'happy'], [tClass, 'proud', 'proud']])});
      }
      break;
    }
    case 'city': {   // every party in the country: the evening street, notes out of every window
      clock = 18.2; X.push('cityNotes');
      P.push({who: 'tito', p: [1.6, 0, 6.6], ...at(lf, t0, [[t0, 'sing', 'grin']]), talk: true, gaze: 'cam'}); H.push({who: 'tito', item: 'mic'});
      P.push({who: 'tita', p: [2.8, 0, 6.9], ...at(lf, t0, [[t0, 'bounce', 'happy']])});
      P.push({who: 'kid', p: [0.6, 0, 7.0], ...at(lf, t0, [[t0, 'cheer', 'grin']])});
      break;
    }
    case 'japan': {   // Kobe: Inoue at the keyboard, his own sing-along machine on a stool
      X.push('kobeNotes');
      const [kx, , kz] = KOBE.keys;
      P.push({who: 'inoue', p: [kx, 0, kz - 0.55], ...at(lf, t0, [[t0, 'hold', 'happy'], [T('japan', 'Daisuke') - 0.2, 'hold', 'smug']]), gaze: [kx, 0.9, kz]});
      P.push({who: 'youngwoman', p: [-33.3, 0, 7.15], ...at(lf, t0, [[t0, 'sing', 'grin']]), talk: true, gaze: [kx, 1.2, kz]}); H.push({who: 'youngwoman', item: 'mic'});
      break;
    }
    case 'credit': {   // the paperboy and the headline
      P.push({who: 'paperboy', p: [9.2, 0, 6.5], ...at(lf, t0, [[t0, 'hold', 'grin']]), talk: true, gaze: 'cam'}); H.push({who: 'paperboy', item: 'paper'});
      break;
    }
    case 'patent': {   // the office: Inoue's desk empty, Roberto's form stamped twice
      P.push({who: 'roberto', p: [DESK_R[0] + 0.45, 0, DESK_R[2] - 0.75], ...at(lf, t0, [[t0, 'idle', 'neutral'], [T('patent', 'oo.') - 0.2, 'proud', 'proud'], [T('patent', '1986.'), 'cheer', 'grin']]), gaze: t < T('patent', 'oo.') ? [DESK_R[0], 0.8, DESK_R[2]] : 'cam'});
      break;
    }
    case 'court': {
      const tHit = T('court', 'Pumanig');
      P.push({who: 'judge', p: [BENCH[0] - 0.2, 0, BENCH[2] - 0.75], ...at(lf, t0, [[t0, 'idle', 'neutral'], [tHit - 0.3, 'point', 'neutral']]), gaze: 'cam'});
      P.push({who: 'roberto', p: [TABLE_R[0], 0, TABLE_R[2] - 0.72], ...at(lf, t0, [[t0, 'idle', 'worried'], [tHit + 0.2, 'cheer', 'grin']]), gaze: t < tHit ? [BENCH[0], 1.4, BENCH[2]] : 'cam'});
      P.push({who: 'rival', p: [TABLE_X[0], 0, TABLE_X[2] - 0.72], ...at(lf, t0, [[t0, 'cross', 'smug'], [tHit + 0.2, 'slump', 'sad']]), gaze: [BENCH[0], 1.4, BENCH[2]]});
      break;
    }
    case 'twenty': {   // the wall of 20
      X.push('frames');
      P.push({who: 'roberto', p: [13.55, 0, -9.7], ...at(lf, t0, [[t0, 'present', 'proud']]), gaze: [11.1, 1.85, -10.9]});
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: X, cars: PARKED, meters: [], things: {}, clock, nStoryCars: PARKED.length, held: H, label, voice};
}
