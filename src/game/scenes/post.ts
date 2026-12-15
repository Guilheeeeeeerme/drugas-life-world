import { POST_ROOM, postGiftShelves } from '../../content/gifts';
import { giftAvailable, localDay, PACKAGE_TAPS, pendingGiftPackage } from '../../world/gifts';
import { CREAM, INK, interior, line, oval, plant, rect, surface, windowArt, type SceneLayout } from './layout';

export const POST_LEVER = 'post-lever';
export const POST_PACKAGE = 'post-package';

export const post: SceneLayout = {
  rooms: [{ id: POST_ROOM, name: 'Correio', x: 0 }],
  zones: [
    surface('post', POST_ROOM, 'floor', 0, 329, 360, 169),
    ...postGiftShelves.map(({ id, x, y, width }) => surface('post', POST_ROOM, id, x, y, width, 12)),
    surface('post', POST_ROOM, 'belt', 48, 282, 220, 12),
  ],
  props: [
    {
      id: POST_LEVER,
      name: 'Puxar alavanca',
      bounds: { x: 277, y: 219, width: 46, height: 66 },
      handle: { x: 281, y: 229, width: 38, height: 46 },
      draw(g, world) {
        const available = giftAvailable(world, localDay());
        const pending = pendingGiftPackage(world);
        rect(g, 275, 219, 51, 76, 0xe5b792, 9, INK);
        oval(g, 301, 230, 15, 15, available ? 0xfaff9e : 0xa4989e, INK);
        if (available) {
          oval(g, 299, 227, 6, 5, CREAM);
          line(g, 0xf9df86, 3, { x: 310, y: 210 }, { x: 314, y: 204 });
          line(g, 0xf9df86, 3, { x: 292, y: 210 }, { x: 288, y: 204 });
        }
        oval(g, 300, 274, 29, 19, 0x997e98, INK);
        const tip = { x: pending ? 313 : 293, y: pending ? 262 : 249 };
        line(g, INK, 7, { x: 300, y: 274 }, tip);
        oval(g, tip.x, tip.y, 19, 18, 0xe48c8d, INK);
        oval(g, tip.x - 3, tip.y - 3, 6, 4, 0xffbeb0);
      },
    },
    {
      id: POST_PACKAGE,
      name: 'Abrir caixa de presente',
      bounds: { x: 152, y: 237, width: 60, height: 46 },
      visible: (world) => pendingGiftPackage(world) !== undefined,
      draw(g, world) {
        const pending = pendingGiftPackage(world);
        if (!pending) return;
        const { tapsRemaining } = pending[1];
        const lidOffset = (PACKAGE_TAPS - tapsRemaining) * 4;
        oval(g, 182, 284, 61, 8, 0x81748a);
        rect(g, 156, 247, 52, 35, 0xf0cb91, 5, INK);
        rect(g, 153, 244 - lidOffset, 58, 12, 0xffddb0, 4, INK);
        rect(g, 176, 247, 12, 35, 0xbb748b, 2);
        rect(g, 176, 244 - lidOffset, 12, 12, 0xd994a8, 2);
        for (let index = 0; index < PACKAGE_TAPS; index++) {
          oval(g, 171 + index * 11, 229, 7, 7, index < tapsRemaining ? 0xfdf4bc : 0x827690, INK);
        }
      },
    },
  ],
  draw(g) {
    interior(g, 0, 0xdccff1, 0xb39cc5, 0xe6bfa9);
    windowArt(g, 241, 24, 77, 66);
    rect(g, 37, 34, 171, 48, CREAM, 12, INK);
    rect(g, 99, 45, 45, 25, 0xe8999d, 4, INK);
    line(g, INK, 2, { x: 100, y: 47 }, { x: 122, y: 59 }, { x: 143, y: 47 });
    line(g, 0xc78c9c, 3, { x: 56, y: 52 }, { x: 85, y: 52 });
    line(g, 0xc78c9c, 3, { x: 66, y: 62 }, { x: 85, y: 62 });
    rect(g, 23, 97, 314, 121, 0xa18ab5, 9, INK);
    rect(g, 32, 104, 296, 104, 0xbca8cb, 5);
    for (const { x, y, width } of postGiftShelves) {
      rect(g, x, y, width, 10, 0xf1d5a6, 3, INK);
      for (const label of [34, 101, 168, 235]) rect(g, x + label - 7, y + 3, 14, 4, CREAM, 1);
    }
    oval(g, 183, 412, 220, 86, 0xc391a2);
    oval(g, 183, 406, 220, 79, 0xf2cbd0, INK);
    oval(g, 183, 407, 185, 54, 0xf5d9d5, 0xd598a6);
    rect(g, 64, 288, 19, 56, 0xa184aa, 4, INK);
    rect(g, 233, 288, 19, 56, 0xa184aa, 4, INK);
    rect(g, 41, 263, 229, 37, 0x80718f, 15, INK);
    rect(g, 48, 265, 215, 15, 0xa597ad, 6);
    for (let x = 62; x < 261; x += 23) {
      line(g, 0x71607e, 2, { x, y: 265 }, { x: x - 5, y: 279 });
    }
    oval(g, 56, 289, 13, 13, 0xe1c8cd, INK);
    oval(g, 253, 289, 13, 13, 0xe1c8cd, INK);
    line(g, 0xdfc8cb, 2, { x: 71, y: 290 }, { x: 239, y: 290 });
    plant(g, 318, 397);
  },
};
