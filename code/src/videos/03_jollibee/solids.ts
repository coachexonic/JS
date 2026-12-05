// 03_jollibee solids for the checkers (town + the kit's workshop + rooms + furniture) + gate waivers (every waiver needs a reason the user accepted).
import {townSolids} from '../../engine/kits/downtown/townData';
import {roomSolids, deskSolid, type Box} from '../../engine/kits/rooms/rooms';
import {PARLOR, COUNTER, COUNTER_S, DINER, DTABLE, DTABLE_S, KITCHEN, KCOUNTER, KCOUNTER_S} from './layout';
const WORKSHOP: Box[] = [[9.9, 14.1, 0, 3.2, -1.55, -1.45, 'workshop back wall'], [9.9, 10.0, 0, 3.2, -1.5, 4.0, 'workshop wall L'], [14.0, 14.1, 0, 3.2, -1.5, 4.0, 'workshop wall R'],
  [10.25, 12.55, 0, 0.92, -1.46, -0.74, 'workbench'], [12.75, 13.85, 0, 1.7, -1.4, -0.9, 'workshop shelf'], [10.0, 11.0, 0, 0.8, 0.7, 1.1, 'sawhorse'], [13.25, 13.8, 0, 0.7, 0.7, 1.1, 'crates']];
const SET: Box[] = [
  ...roomSolids(PARLOR, 'parlor'), ...roomSolids(DINER, 'diner'), ...roomSolids(KITCHEN, 'kitchen'), ...WORKSHOP,
  deskSolid(COUNTER, COUNTER_S, 'counter'), deskSolid(DTABLE, DTABLE_S, 'diner table'), deskSolid(KCOUNTER, KCOUNTER_S, 'kitchen counter'),
];
export const SOLIDS: Box[] = [...townSolids().filter((b) => !b[6].startsWith('far car')), ...SET];   // the party table (end only) is left out: it is not there in the other parlor beats
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...SET.filter((b) => b[2] < 1.0)];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
