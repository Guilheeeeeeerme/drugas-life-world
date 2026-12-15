import type { Activity } from './activities';
import type { PropState, WorldItem } from '../world/types';

export const SCHOOL_BOARD_ID = 'school-classroom-board';
export const SCHOOL_LOCKER_ID = 'school-lockers-locker';
export const SCHOOL_MIXER_ID = 'school-lab-mixer';

export const schoolActivities: readonly Activity[] = [
  {
    id: SCHOOL_BOARD_ID, kind: 'school-board', name: 'Quadro de desenho', shape: 'screen', color: 0x8fb3c9,
    bounds: { x: 55, y: 70, width: 190, height: 120 },
  },
  {
    id: SCHOOL_LOCKER_ID, kind: 'school-locker', name: 'Armário da escola', shape: 'cabinet', color: 0x9db3d2, open: false,
    bounds: { x: 405, y: 120, width: 90, height: 170 },
    tray: { x: 412, y: 140, width: 76, height: 105 },
    handle: { x: 405, y: 200, width: 90, height: 40 },
  },
  {
    id: SCHOOL_MIXER_ID, kind: 'foam-mixer', name: 'Misturador de espuma', shape: 'blender', color: 0xa6c8d8,
    bounds: { x: 765, y: 205, width: 90, height: 80 },
    tray: { x: 770, y: 215, width: 80, height: 45 },
    handle: { x: 765, y: 260, width: 90, height: 20 },
  },
];

export function initialSchoolProps(): Record<string, PropState> {
  return Object.fromEntries(schoolActivities.map(({ id, kind, open }) => [id, open === undefined ? { kind } : { kind, open }]));
}

function item(id: string, kind: string, roomId: string, surfaceId: string, x: number, y = 0): WorldItem {
  return { id, kind, placement: { kind: 'surface', building: 'school', roomId, surfaceId, x, y } };
}

export const schoolItems: readonly WorldItem[] = [
  item('school-chalk', 'chalk', 'classroom', 'floor', 100, 70),
  item('school-foam-blue', 'foam-blue', 'lab', 'lab-shelf', 40),
  item('school-foam-yellow', 'foam-yellow', 'lab', 'lab-shelf', 120),
];
