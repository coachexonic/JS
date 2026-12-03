// 02_karaoke solids for the checkers (town + workshop + rooms + furniture) + gate waivers (every waiver needs a reason the user accepted).
import {townSolids} from '../../engine/kits/downtown/townData';
import {roomSolids, deskSolid, benchSolid, type Box} from '../../engine/kits/rooms/rooms';
import {FIESTA, CLASS, PIANO, OFFICE, DESK_I, DESK_R, DESK_S, COURT, BENCH, BENCH_H, TABLE_R, TABLE_X, TABLE_S, KOBE} from './layout';
const WORKSHOP: Box[] = [[9.9, 14.1, 0, 3.2, -1.55, -1.45, 'workshop back wall'], [9.9, 10.0, 0, 3.2, -1.5, 4.0, 'workshop wall L'], [14.0, 14.1, 0, 3.2, -1.5, 4.0, 'workshop wall R'],
  [10.25, 12.55, 0, 0.92, -1.46, -0.74, 'workbench'], [12.75, 13.85, 0, 1.7, -1.4, -0.9, 'workshop shelf'], [10.0, 11.0, 0, 0.8, 0.7, 1.1, 'sawhorse'], [13.25, 13.8, 0, 0.7, 0.7, 1.1, 'crates']];
const SET: Box[] = [
  ...roomSolids(CLASS, 'classroom'), ...roomSolids(OFFICE, 'office'), ...roomSolids(COURT, 'court'), ...WORKSHOP,
  deskSolid(FIESTA.table, FIESTA.tableS, 'fiesta table'), deskSolid(FIESTA.ktable, FIESTA.ktableS, 'karaoke table'),
  [PIANO[0] - 0.78, PIANO[0] + 0.78, 0, 1.3, PIANO[2] - 0.37, PIANO[2] + 0.37, 'piano'],
  deskSolid(DESK_I, DESK_S, 'desk Inoue'), deskSolid(DESK_R, DESK_S, 'desk Roberto'), benchSolid(BENCH, 3.0, BENCH_H), deskSolid(TABLE_R, TABLE_S, 'table Roberto'), deskSolid(TABLE_X, TABLE_S, 'table rival'),
  [KOBE.keys[0] - 0.55, KOBE.keys[0] + 0.55, 0, 0.9, KOBE.keys[2] - 0.17, KOBE.keys[2] + 0.17, 'keyboard'], [KOBE.stool[0] - 0.22, KOBE.stool[0] + 0.22, 0, 0.9, KOBE.stool[2] - 0.22, KOBE.stool[2] + 0.22, 'stool'],
];
export const SOLIDS: Box[] = [...townSolids().filter((b) => !b[6].startsWith('far car')), ...SET];   // the kit's far-side parked cars are not rendered here
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
