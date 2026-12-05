// 03_jollibee camera: one continuous take per beat; keys land on the narration word (03_CAMERA_GRAMMAR: push-in default, travel not cut).
// A cut inside a take = a key with lead 0 and dur 0.02 (only on a place change: mcdo parlor -> street, study parlor -> diner).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {TUBS, GRILL, MENU, CAL, LINE_B, LINE_I, SHOP_SIGN, RIVAL_SIGN, DTABLE, DINER, DISH, STOVE, CUP_P, PARTY_T} from './layout';
export const PROPS: Props = {
  tubs: [[TUBS[1][0], TUBS[1][1] + 0.15, TUBS[1][2]], [0.6, 0.25, 0.25]],
  grill: [[GRILL[0], GRILL[1] + 0.12, GRILL[2]], [0.4, 0.15, 0.25]],
  menu: [[MENU[0], MENU[1], MENU[2]], [1.35, 0.78, 0.08]],
  cal: [[CAL[0], CAL[1], CAL[2]], [0.34, 0.42, 0.05]],
  line_b: [[LINE_B[2][0], 0.9, LINE_B[2][2]], [0.45, 0.9, 1.7]],
  line_i: [[LINE_I[0], 0.85, LINE_I[2]], [0.35, 0.85, 0.35]],
  shop_sign: [[SHOP_SIGN[0], SHOP_SIGN[1], SHOP_SIGN[2]], [1.85, 0.5, 0.08]],
  shop: [[0, 2.4, 4.3], [4.0, 2.5, 0.3]],
  rival_sign: [[RIVAL_SIGN[0], RIVAL_SIGN[1], RIVAL_SIGN[2]], [1.9, 0.5, 0.08]],
  usa: [[10.8, 2.35, DINER.z0 + 0.1], [1.8, 0.45, 0.08]],
  dtable: [[DTABLE[0], 0.9, DTABLE[2]], [0.75, 0.25, 0.45]],
  stove: [[STOVE[0], STOVE[1] + 0.15, STOVE[2]], [0.4, 0.15, 0.3]],
  dish0: [[DISH[0][0], DISH[0][1] + 0.12, DISH[0][2]], [0.2, 0.15, 0.2]],
  dish1: [[DISH[1][0], DISH[1][1] + 0.1, DISH[1][2]], [0.2, 0.12, 0.2]],
  dish2: [[DISH[2][0], DISH[2][1] + 0.1, DISH[2][2]], [0.2, 0.12, 0.2]],
  dishes: [[DISH[1][0], DISH[1][1] + 0.12, DISH[1][2]], [1.2, 0.18, 0.25]],
  cup: [[CUP_P[0] + 0.2, CUP_P[1] + 0.08, CUP_P[2]], [0.35, 0.12, 0.2]],
  party: [[PARTY_T[0], 0.95, PARTY_T[2]], [1.2, 0.3, 0.45]],
};
const w = (shot: string, word: string, n = 1) => T(shot, word, n);
export const TAKES: Take[] = [
  {name: 'hook', why: 'parlor FS, push to Tony + the cone on "ice cream", arc onto the refusing customers on "ayaw"', keys: [
    K(R.hook, ['tony', 'kid', 'tita'], 'FS', 0, 10, 64, {push: 1.05}),
    K(w('hook', 'ice'), ['tony', 'prop:tubs'], 'MS', 6, 8, 40, {move: 'arc', lead: 0.25, dur: 0.6, push: 1.05}),
    K(w('hook', 'ayaw'), ['tony', 'tita', 'tito'], 'MS', 14, 8, 46, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.04})]},
  {name: 'parlor', why: 'cut to the street: Tony MS, pull back + tilt up to the sign on "prangkisa", wide on "Cubao"', keys: [
    K(R.parlor, 'tony', 'MS', 4, 4, 40, {push: 1.05}),
    K(w('parlor', 'prangkisa'), ['tony', 'prop:shop_sign'], 'FS', -6, 8, 44, {move: 'pullpush', lead: 0.3, dur: 0.8}),
    K(w('parlor', 'Cubao.'), ['prop:shop', 'tony', 'youngwoman'], 'FS', -10, 10, 62, {move: 'dolly', lead: 0.25, dur: 0.8})]},
  {name: 'ask', why: 'parlor: push in on each customer on their noun (threes)', keys: [
    K(R.ask, ['kid', 'tito', 'tita', 'tony'], 'FS', 0, 10, 64, {push: 1.03}),
    K(w('ask', 'sandwich.'), 'kid', 'MS', -18, 6, 38, {move: 'arc', lead: 0.2, dur: 0.5, push: 1.05}),
    K(w('ask', 'Mainit'), 'tito', 'MS', -6, 6, 38, {move: 'pan', lead: 0.2, dur: 0.5, push: 1.05}),
    K(w('ask', 'Hamburger.'), 'tita', 'MS', 14, 6, 38, {move: 'arc', lead: 0.2, dur: 0.5, push: 1.05})]},
  {name: 'add', why: 'menu board grows (two pushes), pull back along the growing burger line on "pila", pan to the lonely ice cream line', keys: [
    K(R.add, ['tony', 'prop:menu'], 'FS', 0, 6, 50, {push: 1.03}),
    K(w('add', 'sandwich.'), 'prop:menu', 'MS', 0, 4, 38, {move: 'pullpush', lead: 0.25, dur: 0.6, push: 1.05}),
    K(w('add', 'hamburger.'), ['prop:menu', 'tony'], 'MS', 4, 4, 40, {move: 'dolly', lead: 0.25, dur: 0.6, push: 1.04}),
    K(w('add', 'pila'), 'prop:line_b', 'FS', 35, 12, 56, {move: 'arc', lead: 0.25, dur: 0.9}),
    K(w('add', 'ice', 1), ['grandma', 'prop:tubs'], 'MS', -16, 6, 40, {move: 'pan', lead: 0.2, dur: 0.7, push: 1.05})]},
  {name: 'drop', why: 'street: Tony points up, the old sign drops on "binitawan", push in on the new sign on "Jollibee"', keys: [
    K(R.drop, ['tony', 'kid', 'tita'], 'FS', 0, 6, 46, {push: 1.04}),
    K(w('drop', 'binitawan'), ['prop:shop_sign', 'tony'], 'FS', 0, 6, 48, {move: 'pullpush', lead: 0.2, dur: 0.6}),
    K(w('drop', 'Jollibee.'), 'prop:shop_sign', 'MS', 0, -6, 40, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'mcdo', why: 'parlor calendar flips three years, cut to the street on "dumating": rival sign pops, pull back to both shops', keys: [
    K(R.mcdo, ['prop:cal', 'tony'], 'MS', -12, 4, 40, {push: 1.06, track: 0, smooth: 0}),
    K(w('mcdo', 'dumating'), ['tony', 'tito', 'kid'], 'FS', 0, 8, 50, {push: 1.04, track: 0, smooth: 0, move: 'dolly', lead: 0, dur: 0.02}),
    K(w('mcdo', "McDonald's."), 'prop:rival_sign', 'MS', 180, 4, 40, {move: 'whip', lead: 0.15, dur: 0.45}),
    K(w('mcdo', 'Cubao.'), 'prop:rival_sign', 'FS', 160, 10, 60, {move: 'pullpush', lead: 0.25, dur: 0.9})]},
  {name: 'sell', why: 'quiet parlor: the friends, push in on tito on "Ibenta"', keys: [
    K(R.sell, ['tito', 'band1', 'tony'], 'FS', 0, 8, 50, {push: 1.04}),
    K(w('sell', 'Ibenta'), ['tito', 'tony'], 'MS', -12, 6, 40, {move: 'pullpush', lead: 0.25, dur: 0.6, push: 1.05})]},
  {name: 'study', why: 'Tony MCU "Hindi", cut to the diner on "Lumipad" (U.S.A. sign), push in to Tony taking notes', keys: [
    K(R.study, 'tony', 'MCU', 0, 12, 36, {push: 1.06, track: 0, smooth: 0}),
    K(w('study', 'Lumipad'), ['prop:usa', 'tony'], 'FS', 0, 8, 50, {push: 1.0, track: 0, smooth: 0, move: 'dolly', lead: 0, dur: 0.02}),
    K(w('study', 'pag-aralan'), ['tony', 'prop:dtable'], 'MS', 8, 8, 40, {move: 'pullpush', lead: 0.25, dur: 0.7, push: 1.05})]},
  {name: 'notice', why: 'Tony + the burger, slow creep in on the face on "Hindi Pinoy"', keys: [
    K(R.notice, ['tony', 'prop:dtable'], 'MS', -8, 8, 40, {push: 1.04}),
    K(w('notice', 'lasa'), 'tony', 'MCU', 0, 6, 36, {move: 'pullpush', lead: 0.25, dur: 0.6, push: 1.03}),
    K(w('notice', 'Hindi'), 'tony', 'CU', 0, 4, 34, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.06})]},
  {name: 'taste', why: 'kitchen: push on the burger, tilt with the sauce on "matamis", truck along the dishes (threes)', keys: [
    K(R.taste, ['tony', 'prop:stove', 'prop:dish0'], 'FS', 0, 8, 48, {push: 1.04}),
    K(w('taste', 'burger'), ['prop:dish0', 'tony'], 'MS', 6, 10, 40, {move: 'pullpush', lead: 0.25, dur: 0.6, push: 1.04}),
    K(w('taste', 'matamis.'), ['prop:dish0', 'tony'], 'MS', 18, 14, 40, {move: 'arc', lead: 0.25, dur: 0.6, push: 1.05}),
    K(w('taste', 'manok'), 'prop:dish1', 'MCU', -4, 24, 34, {move: 'pan', lead: 0.2, dur: 0.5, push: 1.05}),
    K(w('taste', 'spaghetti.'), 'prop:dish2', 'MCU', 6, 22, 34, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.04})]},
  {name: 'win', why: 'golden street: pull back from the door to reveal the whole line on "kalahati", push in on the headline on "Jollibee"', keys: [
    K(R.win, ['tony', 'prop:shop_sign'], 'MS', 8, 6, 40, {push: 1.04}),
    K(w('win', 'kalahati'), ['prop:shop', 'student', 'band2', 'paperboy'], 'FS', 14, 10, 62, {move: 'dolly', lead: 0.25, dur: 0.9}),
    K(w('win', 'Jollibee.'), 'arms:paperboy', 'MS', 0, 2, 38, {move: 'pullpush', lead: 0.25, dur: 0.7, push: 1.08, sy: 0.3})]},
  {name: 'end', why: 'party FS, push in on the kid on "alalahanin", MCU the pushed-away cup on "ayaw"', keys: [
    K(R.end, ['kid', 'tito', 'tita', 'grandma', 'prop:party'], 'FS', 0, 10, 66, {push: 1.04}),
    K(w('end', 'alalahanin'), ['kid', 'prop:cup'], 'MS', -10, 8, 40, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.05}),
    K(w('end', 'ayaw'), ['prop:cup', 'kid'], 'MS', 8, 12, 38, {move: 'arc', lead: 0.2, dur: 0.5, push: 1.05})]},
];
export const KICKS: Kick[] = [{t: T('drop', 'Jollibee.') + 0.05, a: 0.6, z: 0.02}, {t: T('mcdo', "McDonald's.") + 0.05, a: 0.6, z: 0.02}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
