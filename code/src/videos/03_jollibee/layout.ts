// 03_jollibee: where everything stands (shared by set, stage, solids, takes). World = the kit's downtown block re-signed as Cubao 1975;
// the kit's grocery front is the parlor's shop front (x = 0, z = 4.12); open-front rooms behind the near row (parlor, diner, kitchen).
import type {V3} from '../../engine/core/clock';
import type {RoomP} from '../../engine/kits/rooms/rooms';
// the parlor: ice cream house -> Jollibee (hook, ask, add, sell, study a, end party)
export const PARLOR: RoomP = {x0: -16, x1: -8, z0: -14.5, z1: -5.7, wall: '#f2d6c4', floor: '#c9a26a', trim: '#c8432a', h: 4.4};
export const COUNTER: V3 = [-12, 0, -12.1], COUNTER_S: V3 = [5.0, 0.74, 0.8];
export const TONY_C: V3 = [-12.0, 0, -13.05];            // Tony behind the counter
export const TUBS: V3[] = [[-13.75, 0.74, -12.12], [-13.3, 0.74, -12.12], [-12.85, 0.74, -12.12]];
export const GRILL: V3 = [-10.85, 0.74, -12.12];
export const MENU: V3 = [-12.0, 2.25, -14.43];
export const CAL: V3 = [-9.15, 2.0, -14.43];
export const CUST: V3[] = [[-14.2, 0, -10.6], [-9.95, 0, -10.5], [-10.85, 0, -10.75]];   // kid left, tito + tita right: the camera sees Tony between them
export const TONY_F: V3 = [-12.15, 0, -11.2];             // hook: Tony in front of the counter, cone held out
export const LINE_B: V3[] = [0, 1, 2, 3, 4].map((i) => [-10.55 + (i % 2) * 0.12, 0, -10.85 + i * 0.78] as V3);   // burger queue, grows toward the room front
export const LINE_I: V3 = [-13.65, 0, -10.85];                                                                    // the ice cream "queue": one person
export const PARTY_T: V3 = [-11.3, 0, -9.2], PARTY_S: V3 = [2.2, 0.76, 0.8];
export const CUP_P: V3 = [-12.2, 0.76, -9.2];             // the ice cream cup at the party (pushed away on the last "ayaw")
// street: the shop front and the rival across the street (far row faces -z)
export const SHOP_SIGN: V3 = [0, 3.7, 4.3];
export const RIVAL_SIGN: V3 = [0, 3.65, 21.78];
// diner (the US trip)
export const DINER: RoomP = {x0: 7.2, x1: 15.0, z0: -11.0, z1: -2.6, wall: '#cfe3e6', floor: '#b8b0a0', trim: '#2a5f9a', h: 4.4};
export const DTABLE: V3 = [11.1, 0, -8.55], DTABLE_S: V3 = [1.4, 0.76, 0.8];
export const DSEAT: V3 = [11.1, 0, -9.3];
// kitchen (back home, the new taste)
export const KITCHEN: RoomP = {x0: 7.2, x1: 15.0, z0: -24.5, z1: -15.9, wall: '#f2e3c0', floor: '#8a6a48', trim: '#7a3b22', h: 4.4};
export const KCOUNTER: V3 = [11.4, 0, -21.9], KCOUNTER_S: V3 = [4.6, 0.78, 0.8];
export const STOVE: V3 = [9.75, 0.78, -21.9];
export const DISH: V3[] = [[11.0, 0.78, -21.85], [11.95, 0.78, -21.85], [12.9, 0.78, -21.85]];   // burger, chicken, spaghetti
export const TONY_K: V3 = [10.55, 0, -22.85];
