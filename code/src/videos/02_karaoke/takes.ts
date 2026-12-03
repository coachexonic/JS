// 02_karaoke camera: one continuous take per beat; keys land on the narration word (03_CAMERA_GRAMMAR: push-in default, travel not cut).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {KBOX_FIESTA, KBOX_SHOP, DESK_I, DESK_R, FRAMES, BENCH, TABLE_X, KOBE} from './layout';
export const PROPS: Props = {
  kbox_fiesta: [[KBOX_FIESTA[0], KBOX_FIESTA[1] + 0.18, KBOX_FIESTA[2]], [0.34, 0.24, 0.24]],
  school_sign: [[6.85, 3.3, 4.3], [2.4, 1.4, 0.3]],
  door: [[-7.9, 1.2, -6.0], [0.9, 1.2, 0.6]],
  kbox_shop: [[KBOX_SHOP[0], KBOX_SHOP[1] + 0.18, KBOX_SHOP[2]], [0.34, 0.24, 0.24]],
  kbox_voice: [[KBOX_SHOP[0] - 0.2, KBOX_SHOP[1] + 0.6, KBOX_SHOP[2]], [0.55, 0.6, 0.3]],
  kbox_label: [[KBOX_SHOP[0], KBOX_SHOP[1] + 0.3, KBOX_SHOP[2]], [0.36, 0.34, 0.24]],
  city: [[2.0, 4.6, 5.0], [3.5, 2.6, 0.6]],
  kobe_machine: [[KOBE.stool[0], 0.85, KOBE.stool[2]], [0.4, 0.45, 0.3]],
  desks: [[(DESK_I[0] + DESK_R[0]) / 2, 0.9, DESK_I[2]], [1.9, 0.5, 0.5]],
  desk_i: [[DESK_I[0], 0.95, DESK_I[2]], [0.8, 0.45, 0.45]],
  desk_r: [[DESK_R[0], 0.95, DESK_R[2]], [0.8, 0.45, 0.45]],
  form_r: [[DESK_R[0], 0.8, DESK_R[2]], [0.32, 0.12, 0.3]],
  gavel: [[BENCH[0] + 0.7, 1.0, BENCH[2] + 0.2], [0.35, 0.2, 0.25]],
  kbox_x: [[TABLE_X[0] - 0.52, 0.95, TABLE_X[2] + 0.05], [0.3, 0.22, 0.22]],
  frame1: [[FRAMES[0] - 1.24, FRAMES[1] + 1.08, FRAMES[2]], [0.3, 0.32, 0.05]],
  frames: [[FRAMES[0], FRAMES[1], FRAMES[2]], [1.6, 1.4, 0.1]],
};
const w = (shot: string, word: string, n = 1) => T(shot, word, n);
export const TAKES: Take[] = [
  {name: 'hook', why: 'fiesta wide, travel to tito, push in on the box on "patent"', keys: [
    K(R.hook, ['tito', 'tita', 'grandma', 'kid'], 'FS', 18, 9, 54, {push: 1.05}),
    K(w('hook', 'halos'), 'tito', 'MS', 8, 5, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.04}),
    K(w('hook', 'likod'), ['tito', 'prop:kbox_fiesta'], 'MS', 10, 6, 36, {move: 'pullpush', lead: 0.3, dur: 0.7, push: 1.08})]},
  {name: 'school', why: 'dissolve-style cut to the school door, pull back to the sign on "paaralan"', keys: [
    K(R.school, 'roberto', 'MS', 0, 4, 40, {push: 1.06}),
    K(w('school', 'paaralan'), ['roberto', 'prop:school_sign'], 'FS', -8, 8, 42, {move: 'pullpush', lead: 0.3, dur: 0.8})]},
  {name: 'band', why: 'class wide, whip to the stuck band on "kasya" (v6), settle on the door', keys: [
    K(R.band, ['roberto', 'student', 'youngwoman'], 'FS', -25, 12, 64, {push: 1.0}),
    K(w('band', 'kasya'), ['band1', 'band2', 'man'], 'MS', -78, 16, 52, {move: 'arc', lead: 0.1, dur: 0.6, push: 1.06}),
    K(w('band', 'classroom.'), ['band1', 'youngwoman'], 'FS', -70, 10, 62, {move: 'pullpush', lead: 0.25, dur: 0.7})]},
  {name: 'box', why: 'workshop: Roberto + box, push on the box per verb, arc to the student', keys: [
    K(R.box, ['roberto', 'prop:kbox_shop'], 'MS', 4, 6, 50, {push: 1.05}),
    K(w('box', 'Patugtugin'), 'prop:kbox_shop', 'MCU', 10, 10, 36, {move: 'pullpush', lead: 0.25, dur: 0.6, push: 1.06}),
    K(w('box', 'Alisin'), 'prop:kbox_voice', 'MS', -6, 6, 38, {move: 'arc', lead: 0.2, dur: 0.6}),
    K(w('box', 'estudyante'), ['student', 'prop:kbox_shop'], 'MS', 20, 4, 38, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.05})]},   // v5: box3 az 12 -> 20, the push entered the facade behind
  {name: 'name', why: 'push in on the label', keys: [K(R.name, 'prop:kbox_label', 'MCU', 0, 8, 36, {push: 1.1})]},
  {name: 'grow', why: 'one student, pull back to the whole class', keys: [
    K(R.grow, 'student', 'MS', 0, 3, 48, {push: 1.05}),
    K(w('grow', 'buong'), ['student', 'youngwoman', 'kid', 'band2'], 'FS', -40, 14, 70, {move: 'dolly', lead: 0.25, dur: 0.8})]},
  {name: 'city', why: 'cut to the evening street: notes out of every window, crane-like pull back', keys: [
    K(R.city, ['tito', 'tita', 'kid'], 'FS', 0, 6, 40, {push: 1.0}),
    K(w('city', 'bansa.'), ['tito', 'prop:city'], 'WS', 0, 24, 64, {move: 'dolly', lead: 0.2, dur: 0.9})]},
  {name: 'japan', why: 'Kobe street, arc to his machine, push in on Inoue on his name', keys: [
    K(R.japan, ['inoue', 'youngwoman'], 'FS', 6, 8, 40, {push: 1.04}),
    K(w('japan', 'sing-along'), ['prop:kobe_machine', 'inoue'], 'MS', -14, 6, 38, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.05}),
    K(w('japan', 'Daisuke'), 'inoue', 'MS', 12, 4, 38, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.05})]},   // v4 script: machine first, then the name
  {name: 'credit', why: 'paperboy, push in to the headline', keys: [
    K(R.credit, 'paperboy', 'FS', 0, 5, 40, {push: 1.05}),
    K(w('credit', 'mundo,'), 'arms:paperboy', 'MS', 0, 2, 38, {move: 'pullpush', lead: 0.25, dur: 0.7, push: 1.08})]},
  {name: 'patent', why: 'two desks, truck from the empty one to the stamped one, push on the stamps', keys: [
    K(R.patent, 'prop:desks', 'FS', 0, 26, 66, {push: 1.04}),
    K(w('patent', 'Inoue.'), 'prop:desk_i', 'MS', 0, 16, 50, {move: 'pan', lead: 0.25, dur: 0.7}),
    K(w('patent', 'Rosario,'), ['roberto', 'prop:desk_r'], 'MS', 0, 8, 50, {move: 'arc', lead: 0.25, dur: 0.7}),
    K(w('patent', '1983.'), 'prop:form_r', 'MCU', 0, 40, 36, {move: 'pullpush', lead: 0.3, dur: 0.6, push: 1.06})]},
  {name: 'court', why: 'court wide, arc to the copy, push on the gavel, land on Roberto', keys: [
    K(R.court, ['roberto', 'rival', 'judge'], 'FS', 0, 14, 64, {push: 1.04}),
    K(w('court', 'idinemanda'), ['rival', 'prop:kbox_x'], 'MS', 14, 12, 50, {move: 'arc', lead: 0.25, dur: 0.7}),
    K(w('court', 'Pumanig'), ['judge', 'prop:gavel'], 'MS', 0, 10, 50, {move: 'pullpush', lead: 0.3, dur: 0.6, push: 1.06}),
    K(w('court', 'korte.'), 'roberto', 'MS', -10, 4, 50, {move: 'arc', lead: 0.2, dur: 0.6})]},
  {name: 'twenty', why: 'one frame, pull back to all twenty', keys: [
    K(R.twenty, ['roberto', 'prop:frames'], 'FS', -10, 6, 62, {push: 1.04}),
    K(w('twenty', 'Dalawampung'), 'prop:frame1', 'MCU', 0, 0, 36, {move: 'pullpush', lead: 0.2, dur: 0.5}),
    K(w('twenty', 'nakapangalan'), 'prop:frames', 'FS', 0, 4, 60, {move: 'pullpush', lead: 0.3, dur: 0.9})]},
  {name: 'end', why: 'back to the fiesta: tito keeps the mic', keys: [
    K(R.end, ['tito', 'tita', 'kid'], 'FS', 8, 8, 50, {push: 1.04}),
    K(w('end', 'mic,'), 'tito', 'MCU', 16, 4, 36, {move: 'pullpush', lead: 0.25, dur: 0.6, push: 1.05}),
    K(w('end', 'music'), ['tito', 'tita'], 'MS', -8, 6, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.04})]},
];
export const KICKS: Kick[] = [{t: T('patent', '1983.') + 0.05, a: 0.6, z: 0.02}, {t: T('patent', '1986.') + 0.05, a: 0.6, z: 0.02}, {t: T('court', 'Pumanig') + 0.05, a: 0.8, z: 0.03}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
