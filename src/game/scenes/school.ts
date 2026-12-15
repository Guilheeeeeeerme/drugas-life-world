import { schoolActivities, SCHOOL_BOARD_ID } from '../../content/schoolActivities';
import { hexToPhaserColor, roomPalette } from '../../style/tokens';
import type { WorldState } from '../../world/types';
import { activityProps, activityZones } from './activityArt';
import { CREAM, INK, interior, line, oval, rect, surface, windowArt, type SceneLayout, type SceneProp } from './layout';

function boardProp(): SceneProp {
  const bounds = { x: 55, y: 70, width: 190, height: 120 };
  return {
    id: SCHOOL_BOARD_ID,
    name: 'Quadro de desenho',
    bounds,
    draw(g, world) {
      const mode = world.props[SCHOOL_BOARD_ID]?.mode ?? 0;
      rect(g, 55, 70, 190, 120, 0x76566f, 9, INK);
      rect(g, 62, 77, 176, 99, 0x405b62, 5, INK);
      rect(g, 72, 177, 150, 7, CREAM, 3, INK);
      if (mode === 1) {
        oval(g, 150, 121, 42, 42, 0xffd56f, INK);
        for (const [x, y] of [[150, 87], [150, 155], [116, 121], [184, 121], [126, 97], [174, 145], [126, 145], [174, 97]] as const) {
          line(g, 0xffd56f, 3, { x: 150 + (x - 150) * 0.72, y: 121 + (y - 121) * 0.72 }, { x, y });
        }
      } else if (mode === 2) {
        rect(g, 116, 119, 69, 43, 0xf0b6c3, 3, INK);
        g.fillStyle(0xd8909f).fillTriangle(106, 121, 150, 88, 194, 121);
        g.lineStyle(2, INK).strokeTriangle(106, 121, 150, 88, 194, 121);
        rect(g, 143, 139, 18, 23, 0x9ec9d8, 2, INK);
        rect(g, 124, 127, 13, 12, CREAM, 2, INK);
      } else if (mode === 3) {
        for (const [x, y, size] of [[105, 102, 10], [151, 122, 14], [195, 96, 8], [190, 151, 9], [116, 151, 7]] as const) {
          oval(g, x, y, size, size, 0xffd979, INK);
          line(g, CREAM, 1.5, { x: x - size, y }, { x: x + size, y });
          line(g, CREAM, 1.5, { x, y: y - size }, { x, y: y + size });
        }
      } else {
        line(g, 0xa8d1c7, 3, { x: 99, y: 142 }, { x: 130, y: 112 }, { x: 159, y: 134 }, { x: 193, y: 101 });
      }
    },
  };
}

export const school: SceneLayout = {
  rooms: [
    { id: 'classroom', name: 'Sala de aula', icon: '🧑‍🏫', x: 0 },
    { id: 'lockers', name: 'Armários', icon: '🎒', x: 360 },
    { id: 'lab', name: 'Laboratório', icon: '🧪', x: 720 },
  ],
  zones: [
    surface('school', 'classroom', 'floor', 0, 318, 360, 180),
    surface('school', 'classroom', 'desk', 42, 294, 196, 12),
    surface('school', 'lockers', 'floor', 360, 318, 360, 180),
    surface('school', 'lab', 'floor', 720, 318, 360, 180),
    surface('school', 'lab', 'lab-shelf', 740, 260, 170, 12),
    ...activityZones(schoolActivities),
  ],
  props: [boardProp(), ...activityProps(schoolActivities).filter(({ id }) => id !== SCHOOL_BOARD_ID)],
  draw(g, _world) {
    for (const [index, palette] of ['living', 'bedroom_kids', 'bathroom'].entries()) {
      const c = roomPalette(palette);
      const x = index * 360;
      interior(g, x, hexToPhaserColor(c.wall), hexToPhaserColor(c.trim), hexToPhaserColor(c.floor));
      rect(g, x + 354, 0, 6, 500, 0x8c718c);
    }
    windowArt(g, 270, 75, 60, 80);
    for (const x of [42, 133, 224]) {
      rect(g, x, 294, 75, 17, 0xbd8c72, 5, INK);
      rect(g, x + 7, 309, 8, 58, 0x76565f, 3, INK);
      rect(g, x + 60, 309, 8, 58, 0x76565f, 3, INK);
    }
    for (const x of [376, 472, 568]) {
      rect(g, x, 117, 82, 190, 0x7888a9, 7, INK);
      for (const y of [150, 184, 218]) rect(g, x + 10, y, 62, 4, 0xaab8d0, 2);
      oval(g, x + 63, 234, 6, 6, CREAM, INK);
    }
    rect(g, 735, 269, 180, 19, 0x9c7891, 5, INK);
    rect(g, 748, 285, 12, 78, 0x6f586b, 3, INK);
    rect(g, 892, 285, 12, 78, 0x6f586b, 3, INK);
    rect(g, 944, 143, 86, 113, 0xc6d9d5, 8, INK);
    for (const [x, color] of [[962, 0x8ec5e8], [990, 0xf3d379], [1016, 0x8fd0a5]] as const) {
      rect(g, x, 178, 17, 47, color, 4, INK);
      rect(g, x + 3, 169, 11, 10, CREAM, 2, INK);
    }
  },
};
