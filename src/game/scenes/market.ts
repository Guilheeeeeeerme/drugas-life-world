import { MARKET_PLANT_ID, marketActivities } from '../../content/activities';
import { BALLOON_BUTTON_ID, BALLOON_DURATION, MARKET_COMPARTMENT_ID } from '../../world/secrets';
import { activityProps, activityZones } from './activityArt';
import { CREAM, INK, container, interior, line, oval, rect, surface, windowArt, type SceneLayout } from './layout';

export const market: SceneLayout = {
  rooms: [{ id: 'shop', name: 'Mercadinho', x: 0 }],
  props: [
    ...activityProps(marketActivities),
    {
      id: MARKET_COMPARTMENT_ID, name: 'Compartimento secreto',
      bounds: { x: 70, y: 44, width: 102, height: 45 },
      draw(g, world) {
        const { open, mode = 0 } = world.props[MARKET_COMPARTMENT_ID] ?? {};
        if (open) {
          rect(g, 70, 39, 102, 52, 0x8a5f69, 8, INK);
          rect(g, 73, 46, 97, 40, 0x634c61, 5);
          rect(g, 73, 81, 97, 5, 0xf4bd87, 3);
        } else {
          for (const [index, color] of [0x74a8d8, 0xffcd70, 0xe8838c].entries()) {
            oval(g, 106 + 15 * index, 66, 12, 12, index < mode ? color : 0xc4987f, INK);
          }
        }
      },
    },
    {
      id: BALLOON_BUTTON_ID, name: 'Botão de balões',
      bounds: { x: 312, y: 370, width: 46, height: 38 },
      handle: { x: 312, y: 370, width: 46, height: 38 },
      visible: (world) => world.props[MARKET_PLANT_ID]?.mode === 1,
      animated: (world) => world.props[BALLOON_BUTTON_ID]?.until !== undefined,
      draw(g, world, time) {
        oval(g, 335, 389, 37, 27, 0xe9b5bb, INK);
        oval(g, 335, 386, 16, 17, 0xe9859c, INK);
        line(g, INK, 1.5, { x: 335, y: 394 }, { x: 331, y: 399 });
        const until = world.props[BALLOON_BUTTON_ID]?.until;
        if (until === undefined) return;
        const rise = time === 0 ? 0.35 : Math.max(0, Math.min(1, 1 - (until - Date.now()) / BALLOON_DURATION));
        for (const [i, color] of [0xed93aa, 0x91ced8, 0xf9cf7e, 0xbaa1d9, 0x9ed3aa].entries()) {
          const x = 315 - i * 31 + Math.sin(9 * rise + i) * 8;
          const y = 353 - rise * 395 + (i % 2) * 32;
          oval(g, x, y, 26, 35, color, INK);
          oval(g, x - 5, y - 6, 6, 9, CREAM);
          line(g, INK, 1.5, { x, y: y + 17 }, { x: x - 4, y: y + 26 }, { x, y: y + 33 });
        }
      },
    },
  ],
  zones: [
    surface('market', 'shop', 'floor', 0, 319, 360, 179),
    surface('market', 'shop', 'upper-shelf', 21, 183, 192, 9),
    surface('market', 'shop', 'middle-shelf', 21, 229, 192, 9),
    surface('market', 'shop', 'lower-shelf', 21, 276, 192, 9),
    surface('market', 'shop', 'pantry-shelf', 13, 333, 210, 12),
    surface('market', 'shop', 'checkout', 242, 290, 109, 13),
    container(MARKET_COMPARTMENT_ID, 73, 46, 97, 40),
    ...activityZones(marketActivities),
  ],
  draw(g) {
    interior(g, 0, 0xffe0a8, 0xdba98c, 0xe7b49d);
    for (let x = 8; x < 360; x += 28) rect(g, x, 14, 14, 282, 0xfad59f);
    windowArt(g, 254, 122, 73, 81);
    rect(g, 12, 102, 336, 24, 0xf5aa95, 7, INK);
    for (let i = 0; i < 12; i++) rect(g, 13 + i * 28, 102, 27, 24, i % 2 ? 0xffebc6 : 0xf5aa95, 5);
    line(g, INK, 2, { x: 13, y: 102 }, { x: 347, y: 102 });
    oval(g, 179, 404, 284, 119, 0xca967e);
    oval(g, 179, 398, 284, 112, 0xf2d7ab, 0xce9c87);
    oval(g, 179, 398, 251, 83, 0xf8e2bc, 0xdab19a);
    rect(g, 71, 48, 100, 40, CREAM, 11, INK);
    rect(g, 103, 64, 35, 17, 0xdd9c72, 5, INK);
    for (const x of [109, 121, 133]) oval(g, x, 65, 15, 15, 0x98be91, INK);
    rect(g, 15, 138, 205, 173, 0xba8d74, 8, INK);
    rect(g, 22, 145, 191, 158, 0xddad88, 6);
    for (const y of [183, 229, 276]) {
      rect(g, 18, y - 3, 198, 13, 0xf7cb98, 4, INK);
      rect(g, 92, y + 1, 27, 6, 0xffebc6, 2);
    }
    rect(g, 13, 317, 211, 20, 0xba8d74, 6, INK);
    rect(g, 13, 329, 211, 12, 0xf7cb98, 4, INK);
    rect(g, 241, 284, 110, 47, 0xeaa38e, 5, INK);
    rect(g, 236, 279, 120, 15, 0xffebc6, 6, INK);
    line(g, 0x8f6475, 3, { x: 245, y: 292 }, { x: 348, y: 292 });
    rect(g, 267, 307, 55, 12, 0xffc5a3, 4, INK);
  },
};
