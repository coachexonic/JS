// 03_jollibee light story: day parlor/street, indoor (quiet) parlor for the friends, day diner, warm lamp-lit kitchen, golden street + party.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day'], [R.sell, 'indoor'], [R.study, 'day'], [R.taste, 'day'], [R.win, 'golden']];
// v1: the kitchen lamp rig (INTERIOR) washed the food out; the kitchen now uses day light like the diner (kept for later tests)
export const INTERIOR = {shots: [] as string[], centre: [11.4, -20.1] as [number, number], pool: [11.4, 0, -21.8] as [number, number, number],
  lamp: [11.6, 2.9, -20.9] as [number, number, number], lampPt: [11.6, 2.7, -21.1] as [number, number, number], cool: [13.8, 2.4, -16.7] as [number, number, number], warm: [10.6, 2.8, -19.5] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** same measured fixes as 02_karaoke v3 (world ink and caption stroke vs the reference) */
export const INK = {widthNear: 6.2, widthFar: 5.4, farOpacity: 1, fadeNear: 25, fadeFar: 45};
export const CAP_STROKE = 22;
