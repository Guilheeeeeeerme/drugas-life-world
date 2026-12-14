import { CREAM, INK, interior, line, oval, plant, rect, surface, windowArt, type SceneLayout } from './layout';

export const market: SceneLayout = {
  rooms: [{ id: 'shop', name: 'Mercadinho', x: 0 }],
  props: [],
  zones: [
    surface('market', 'shop', 'floor', 0, 319, 360, 179),
    surface('market', 'shop', 'upper-shelf', 21, 183, 192, 9),
    surface('market', 'shop', 'middle-shelf', 21, 229, 192, 9),
    surface('market', 'shop', 'lower-shelf', 21, 276, 192, 9),
    surface('market', 'shop', 'checkout', 242, 290, 109, 13),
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
    for (const x of [43, 65]) {
      rect(g, x, 246, 15, 26, 0xe6a9b4, 3, INK);
      rect(g, x + 3, 241, 9, 6, 0xffe7ae, 2, INK);
      rect(g, x + 2, 253, 11, 8, CREAM, 2);
    }
    rect(g, 154, 153, 43, 27, 0x9fc298, 4, INK);
    line(g, 0x709477, 2, { x: 159, y: 164 }, { x: 192, y: 164 });
    line(g, 0x709477, 2, { x: 159, y: 172 }, { x: 192, y: 172 });
    rect(g, 241, 284, 110, 47, 0xeaa38e, 5, INK);
    rect(g, 236, 279, 120, 15, 0xffebc6, 6, INK);
    rect(g, 252, 266, 44, 15, 0xabbd9e, 4, INK);
    rect(g, 260, 249, 34, 20, 0xadc7a9, 5, INK);
    rect(g, 266, 253, 22, 9, 0xe4eabd, 3);
    rect(g, 267, 307, 55, 12, 0xffc5a3, 4, INK);
    rect(g, 138, 364, 58, 29, 0xdc8f78, 6, INK);
    rect(g, 134, 360, 66, 10, 0xf7b690, 5, INK);
    line(g, INK, 2, { x: 148, y: 358 }, { x: 159, y: 343 }, { x: 179, y: 343 }, { x: 188, y: 358 });
    for (const x of [155, 168, 181]) rect(g, x, 374, 3, 13, 0xf4b28b, 1);
    plant(g, 323, 372);
  },
};
