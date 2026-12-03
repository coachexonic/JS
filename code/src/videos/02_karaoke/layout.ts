// 02_karaoke: where everything stands (shared by set, stage, solids, takes). World = the kit's downtown block, re-signed as Manila,
// plus three open-front rooms built behind the near row (classroom, patent office, court) and the kit's workshop (x = 12).
import type {V3} from '../../engine/core/clock';
import type {RoomP} from '../../engine/kits/rooms/rooms';
// fiesta on the street (hook + end): long table, karaoke table, bunting between the lamp posts
export const FIESTA = {table: [20.5, 0, 10.2] as V3, tableS: [4.0, 0.76, 0.8] as V3, ktable: [16.9, 0, 10.4] as V3, ktableS: [0.72, 0.72, 0.56] as V3};
export const KBOX_FIESTA: V3 = [16.9, 0.72, 10.4];
// classroom (band gag, one student -> whole class)
export const CLASS: RoomP = {x0: -16, x1: -8, z0: -12, z1: -3.2, wall: '#e6cf9e', paper: true, floor: '#a87a48', door: {side: 'R', z: -6.0, w: 1.25}};
export const PIANO: V3 = [-14.3, 0, -11.35];
export const CHAIRS: V3[] = [[-12.6, 0, -8.4], [-11.75, 0, -8.4], [-10.9, 0, -8.4], [-10.05, 0, -8.4], [-12.2, 0, -7.3], [-11.35, 0, -7.3], [-10.5, 0, -7.3]];
// workshop (the kit's, x = 12): the box on the workbench
export const KBOX_SHOP: V3 = [11.0, 0.915, -0.95];
// patent office + the wall of 20 frames
export const OFFICE: RoomP = {x0: 7.2, x1: 15.0, z0: -11.0, z1: -2.6, wall: '#d8e0d0', floor: '#8a6a48', trim: '#4a3a2c'};
export const DESK_I: V3 = [9.95, 0, -8.0], DESK_R: V3 = [12.25, 0, -8.0], DESK_S: V3 = [1.6, 0.78, 0.8];
export const FRAMES: V3 = [11.1, 1.85, -10.9];
// court
export const COURT: RoomP = {x0: 7.2, x1: 15.0, z0: -22.0, z1: -13.4, wall: '#cdb48a', floor: '#6e4a30', trim: '#4a2418'};
export const BENCH: V3 = [11.1, 0, -20.4], BENCH_H = 0.88;
export const TABLE_R: V3 = [10.0, 0, -17.2], TABLE_X: V3 = [12.2, 0, -17.2], TABLE_S: V3 = [1.7, 0.76, 0.7];
// Kobe corner (far west end of the block)
export const KOBE = {keys: [-35.4, 0, 6.55] as V3, stool: [-34.2, 0, 6.4] as V3};
