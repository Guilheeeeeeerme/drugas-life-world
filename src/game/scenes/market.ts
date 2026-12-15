import { MARKET_PLANT_ID, marketActivities } from '../../content/activities';
import { hexToPhaserColor, paletteColor, roomPalette } from '../../style/tokens';
import { BALLOON_BUTTON_ID, BALLOON_DURATION, MARKET_COMPARTMENT_ID } from '../../world/secrets';
import { activityProps, activityZones } from './activityArt';
import { CREAM, INK, container, interior, line, oval, plant, rect, surface, windowArt, type SceneLayout } from './layout';

const P = (name: string) => hexToPhaserColor(paletteColor(name));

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
    const c = roomPalette('market');
    interior(g, 0, hexToPhaserColor(c.wall), hexToPhaserColor(c.trim), hexToPhaserColor(c.floor));
    for (let x = 8; x < 360; x += 28) rect(g, x, 14, 14, 282, P('woodLight'));
    windowArt(g, 254, 122, 73, 81);
    rect(g, 12, 102, 336, 24, P('accent'), 7, 'prop');
    for (let i = 0; i < 12; i++) {
      rect(g, 13 + i * 28, 102, 27, 24, i % 2 ? P('highlight') : P('accent'), 5);
    }
    line(g, 'prop', 2, { x: 13, y: 102 }, { x: 347, y: 102 });
    oval(g, 179, 404, 284, 119, P('wood'));
    oval(g, 179, 398, 284, 112, P('mapCream'), 'prop');
    oval(g, 179, 398, 251, 83, P('cream'), 'prop');
    rect(g, 71, 48, 100, 40, P('cream'), 11, 'prop');
    rect(g, 103, 64, 35, 17, P('woodLight'), 5, 'prop');
    for (const x of [109, 121, 133]) oval(g, x, 65, 15, 15, P('emerald'), 'prop');
    rect(g, 15, 138, 205, 173, P('wood'), 8, 'prop');
    rect(g, 22, 145, 191, 158, P('woodLight'), 6);
    for (const y of [183, 229, 276]) {
      rect(g, 18, y - 3, 198, 13, P('windowGlow'), 4, 'prop');
      rect(g, 92, y + 1, 27, 6, P('highlight'), 2);
    }
    rect(g, 13, 317, 211, 20, P('wood'), 6, 'prop');
    rect(g, 13, 329, 211, 12, P('windowGlow'), 4, 'prop');
    for (const x of [43, 65]) {
      rect(g, x, 246, 15, 26, P('rose'), 3, 'prop');
      rect(g, x + 3, 241, 9, 6, P('windowGlow'), 2, 'prop');
      rect(g, x + 2, 253, 11, 8, P('cream'), 2);
    }
    rect(g, 154, 153, 43, 27, P('mint'), 4, 'prop');
    line(g, P('emerald'), 2, { x: 159, y: 164 }, { x: 192, y: 164 });
    line(g, P('emerald'), 2, { x: 159, y: 172 }, { x: 192, y: 172 });
    rect(g, 241, 284, 110, 47, P('rose'), 5, 'prop');
    rect(g, 236, 279, 120, 15, P('highlight'), 6, 'prop');
    rect(g, 252, 266, 44, 15, P('emerald'), 4, 'prop');
    rect(g, 260, 249, 34, 20, P('mint'), 5, 'prop');
    rect(g, 266, 253, 22, 9, P('cream'), 3);
    rect(g, 267, 307, 55, 12, P('accent'), 4, 'prop');
    rect(g, 138, 364, 58, 29, P('woodLight'), 6, 'prop');
    rect(g, 134, 360, 66, 10, P('windowGlow'), 5, 'prop');
    line(g, 'prop', 2, { x: 148, y: 358 }, { x: 159, y: 343 }, { x: 179, y: 343 }, { x: 188, y: 358 });
    for (const x of [155, 168, 181]) rect(g, x, 374, 3, 13, P('woodLight'), 1);
    plant(g, 323, 372);
  },
};