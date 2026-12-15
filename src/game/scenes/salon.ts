import { SALON_CHAIR_IDS, SALON_FITTING_ID, SALON_WASH_ID } from '../../content/avatarCatalog';
import { DISCOVERIES } from '../../world/secrets';
import { CREAM, INK, interior, line, oval, plant, rect, surface, type SceneLayout, type SceneProp } from './layout';

function chair(x: number, id: string, name: string): SceneProp {
  return {
    id, name, bounds: { x: x - 33, y: 281, width: 66, height: 94 },
    handle: { x: x - 15, y: 354, width: 30, height: 22 },
    draw(g, world) {
      if (id === SALON_CHAIR_IDS[0] && world.secrets[DISCOVERIES.salon]) {
        sparkle(g, x - 34, 290, 8);
        sparkle(g, x + 37, 276, 10);
      }
      oval(g, x, 368, 60, 16, 0xa787aa, INK);
      rect(g, x - 6, 326, 12, 41, 0xd8b6cc, 5, INK);
      rect(g, x - 27, 276, 54, 60, 0xe6a2b7, 14, INK);
      rect(g, x - 20, 284, 40, 40, 0xf4b7c9, 10);
      rect(g, x - 32, 322, 64, 17, 0xc883a5, 6, INK);
      for (const side of [-1, 1]) rect(g, x + side * 25 - 8, 309, 16, 9, 0xf5c4d2, 4, INK);
    },
  };
}

function sparkle(g: Parameters<SceneLayout['draw']>[0], x: number, y: number, size: number): void {
  g.fillStyle(0xffdf87).fillPoints([
    { x, y: y - size }, { x: x + size / 3, y: y - size / 3 }, { x: x + size, y },
    { x: x + size / 3, y: y + size / 3 }, { x, y: y + size },
    { x: x - size / 3, y: y + size / 3 }, { x: x - size, y }, { x: x - size / 3, y: y - size / 3 },
  ], true);
}

const fitting: SceneProp = {
  id: SALON_FITTING_ID,
  name: 'Cortina do provador',
  bounds: { x: 460, y: 289, width: 43, height: 104 },
  handle: { x: 469, y: 338, width: 28, height: 39 },
  draw(g, world) {
    rect(g, 459, 290, 162, 142, 0xa070b4, 12, INK);
    rect(g, 468, 299, 144, 121, 0xefc0ca, 10);
    oval(g, 540, 409, 129, 31, 0xc68baa, INK);
    const open = world.props[SALON_FITTING_ID]?.open;
    for (const edge of open ? [470, 576] : [470, 539]) {
      rect(g, edge, 304, open ? 33 : 71, 107, 0xbc85c2, 7, INK);
      for (const offset of [8, 21]) rect(g, edge + offset, 308, 4, 94, 0xd09bce, 2);
    }
    rect(g, 454, 286, 172, 13, 0xf6d394, 6, INK);
    sparkle(g, 540, 284, 14);
    sparkle(g, 475, 317, 7);
    sparkle(g, 602, 320, 8);
    if (Object.values(world.characters).some(({ pose, placement }) =>
      pose === 'fitting' && placement.kind === 'room' && placement.building === 'salon' && placement.roomId === 'costumes')) {
      sparkle(g, 498, 349, 10);
      sparkle(g, 582, 357, 12);
      sparkle(g, 572, 400, 6);
    }
  },
};

export const salon: SceneLayout = {
  rooms: [{ id: 'style', name: 'Cabelo', icon: '✂', x: 0 }, { id: 'costumes', name: 'Fantasias', icon: '★', x: 360 }],
  zones: [
    surface('salon', 'style', 'floor', 0, 318, 360, 180),
    surface('salon', 'style', 'dyes', 18, 154, 324, 12),
    surface('salon', 'style', 'tools', 59, 211, 242, 12),
    surface('salon', 'costumes', 'floor', 360, 318, 360, 180),
    ...[141, 194, 247].map((y, row) => surface('salon', 'costumes', 'rack-' + row, 384, y, 312, 12)),
  ],
  props: [
    chair(74, SALON_CHAIR_IDS[0], 'Cadeira principal'),
    chair(175, SALON_CHAIR_IDS[1], 'Segunda cadeira'),
    {
      id: SALON_WASH_ID,
      name: 'Lavar no lavatório',
      bounds: { x: 242, y: 269, width: 90, height: 88 },
      handle: { x: 304, y: 270, width: 33, height: 42 },
      draw(g) {
        rect(g, 251, 300, 59, 46, 0xa18db8, 7, INK);
        oval(g, 281, 299, 78, 30, 0xfce4df, INK);
        oval(g, 281, 296, 57, 15, 0xafd5d2, INK);
        line(g, INK, 5, { x: 311, y: 293 }, { x: 311, y: 275 }, { x: 303, y: 272 }, { x: 296, y: 278 });
        rect(g, 317, 275, 12, 8, 0xe4b0c2, 3, INK);
      },
    },
    fitting,
  ],
  draw(g) {
    interior(g, 0, 0xefd3e8, 0xcb9fbd, 0xe1b9cf);
    interior(g, 360, 0xf4d0c8, 0xd69aaa, 0xedb8ad);
    oval(g, 181, 405, 281, 103, 0xd19ab6, INK);
    oval(g, 181, 405, 259, 85, 0xf7d2d5, 0xe4adc6);
    oval(g, 540, 418, 231, 76, 0xe39da8);
    rect(g, 118, 37, 124, 63, 0xd19bbd, 15, INK);
    rect(g, 124, 43, 112, 51, 0xc6e4e4, 12, INK);
    line(g, 0xf7f0e9, 3, { x: 141, y: 80 }, { x: 164, y: 53 });
    line(g, 0xf7f0e9, 3, { x: 154, y: 83 }, { x: 180, y: 55 });
    sparkle(g, 218, 62, 8);
    rect(g, 15, 154, 330, 12, 0xf8dbd0, 5, INK);
    rect(g, 55, 211, 250, 12, 0xf8dbd0, 5, INK);
    rect(g, 380, 92, 320, 167, 0xdca4ad, 10, INK);
    rect(g, 386, 98, 308, 152, 0xf2c8bc, 7);
    for (const y of [141, 194, 247]) rect(g, 380, y, 320, 11, 0xffe1c7, 5, INK);
    for (const x of [403, 677]) sparkle(g, x, 62, 13);
    rect(g, 482, 48, 116, 30, CREAM, 13, INK);
    for (const x of [516, 540, 564]) sparkle(g, x, 63, 9);
    plant(g, 326, 410);
    plant(g, 675, 414);
  },
};
