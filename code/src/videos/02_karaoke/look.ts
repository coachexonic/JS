// 02_karaoke light story: golden fiesta, day school/street, lamp-lit workshop, golden evening montage, day Kobe/office/court, golden end.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'golden'], [R.school, 'day'], [R.box, 'workshop'], [R.grow, 'day'], [R.city, 'golden'], [R.japan, 'day'], [R.end, 'golden']];
export const INTERIOR = {shots: ['box', 'name'], centre: [11.6, 0.6] as [number, number], pool: [11.0, 0, -0.5] as [number, number, number],
  lamp: [11.7, 2.45, -0.2] as [number, number, number], lampPt: [11.7, 2.3, -0.3] as [number, number, number], cool: [13.6, 2.2, 2.6] as [number, number, number], warm: [11.2, 2.7, 0.6] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** v2 (measured vs 5 Ricks Clips Shorts): world ink area 2.1 % vs RC 3.3 %. Cause: thin world lines that fade with distance.
 *  Fix: thicker world ink (3.8/2.9 -> 6.2/5.4 px at 1080x1920) and no distance fade-out inside a shot's range. */
export const INK = {widthNear: 6.2, widthFar: 5.4, farOpacity: 1, fadeNear: 25, fadeFar: 45};
/** v3: line thickness 2.94 vs RC 3.33 px; without captions 3.03 vs 3.15 (close). Cause: caption outline (median 3 px vs RC 5 px at 540).
 *  Fix: caption stroke 11 -> 22 px at 1080x1920 (tested 18 / 22 on 8 frames). */
export const CAP_STROKE = 22;
