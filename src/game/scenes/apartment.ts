import type Phaser from 'phaser';
import { apartmentActivities, PICTURE_ID } from '../../content/activities';
import { apartmentRooms } from '../../decor/editor';
import { CABINET_ID, COOKER_ID, FRIDGE_ID } from '../../world/initial';
import { applyDiscovery, SAFE_ID } from '../../world/secrets';
import type { WorldState } from '../../world/types';
import { activityProps, activityZones } from './activityArt';
import { decorateInterior } from './decorArt';
import { CREAM, INK, container, line, oval, plant, rect, surface, windowArt, type SceneLayout } from './layout';

type Graphics = Phaser.GameObjects.Graphics;

function kitchen(g: Graphics, world: WorldState): void {
  decorateInterior(g, 0, [0xf4d2e0, 0xc696a5, 0xe6b998], world.decor.kitchen);
  if (!world.decor.kitchen?.wallId) {
    for (let x = 15; x < 359; x += 24) {
      for (let y = 25; y < 290; y += 25) oval(g, x, y, 2.5, 2.5, 0xe5afc7);
    }
  }
  oval(g, 170, 391, 272, 114, 0xce927d);
  oval(g, 170, 381, 272, 101, 0xf6ceaf, 0xca8e80);
  oval(g, 170, 381, 244, 81, 0xf9dbc0, 0xe2a897);
  oval(g, 174, 319, 301, 31, 0xbb8c78);
  rect(g, 93, 263, 184, 57, 0x9fc9ab, 7, INK);
  rect(g, 98, 277, 78, 35, 0xb8d9b6, 4, INK);
  rect(g, 179, 277, 89, 35, 0xb8d9b6, 4, INK);
  rect(g, 135, 286, 12, 4, 0xfbda98, 2, INK);
  rect(g, 214, 286, 12, 4, 0xfbda98, 2, INK);
  rect(g, 86, 265, 195, 12, 0xffe3b6, 5, INK);
  plant(g, 329, 341);
  rect(g, 27, 418, 72, 35, 0xe8a2a2, 13, INK);
  rect(g, 25, 412, 76, 16, 0xf5bcc0, 6, INK);
  rect(g, 17, 393, 84, 25, 0xe8a2a2, 11, INK);
  rect(g, 29, 397, 25, 21, 0xffd8ae, 6, INK);
  oval(g, 73, 346, 82, 16, 0xf6d3a1, INK);
  rect(g, 68, 351, 10, 29, 0xba8376, 3, INK);
  oval(g, 295, 457, 55, 17, 0xe2aa98);
  oval(g, 295, 449, 47, 14, 0xf9d3b1, 0xcf9a88);
}

function bedroom(g: Graphics, world: WorldState): void {
  decorateInterior(g, 360, [0xd9d0ed, 0xb9a2cd, 0xe6c4a5], world.decor.bedroom);
  rect(g, 573, 83, 81, 107, 0xf2d6b2, 7, INK);
  rect(g, 580, 90, 67, 93, 0xa7a1d2, 4);
  oval(g, 612, 118, 24, 29, 0xf9dd9b);
  oval(g, 620, 113, 18, 22, 0xa7a1d2);
  for (const x of [590, 633, 616]) oval(g, x, x === 616 ? 155 : 137, 4, 4, CREAM);
  oval(g, 525, 386, 248, 91, 0xc1a4c2);
  oval(g, 525, 378, 248, 85, 0xcab9e1, 0xa389ba);
  oval(g, 525, 378, 208, 60, 0xdfcee7, 0xb9a3c6);
  rect(g, 403, 231, 196, 111, 0xbd7f79, 17, INK);
  rect(g, 413, 249, 173, 75, 0xffeadb, 13, INK);
  rect(g, 425, 255, 57, 32, 0xf6c2cc, 12, INK);
  rect(g, 484, 258, 102, 70, 0xb994cd, 15, INK);
  for (let x = 501; x < 585; x += 19) for (let y = 269; y < 325; y += 14) oval(g, x, y, 4, 4, 0xe4c7e8);
  rect(g, 402, 320, 197, 24, 0xce928f, 6, INK);
  rect(g, 419, 340, 12, 15, 0x996c70, 3, INK);
  rect(g, 570, 340, 12, 15, 0x996c70, 3, INK);
  rect(g, 615, 272, 65, 55, 0xf1be9e, 7, INK);
  rect(g, 621, 277, 53, 19, 0xf7d1ac, 4, INK);
  rect(g, 642, 283, 13, 4, 0xc78e7c, 2, INK);
}

function bathroom(g: Graphics, world: WorldState): void {
  decorateInterior(g, 720, [0xc6e3da, 0x97b9ae, 0xdfceaa], world.decor.bathroom);
  if (!world.decor.bathroom?.wallId) {
    for (let x = 736; x < 1080; x += 30) line(g, 0xaed0c6, 1, { x, y: 15 }, { x, y: 299 });
    for (let y = 35; y < 299; y += 27) line(g, 0xaed0c6, 1, { x: 720, y }, { x: 1080, y });
  }
  windowArt(g, 766, 108, 70, 69);
  oval(g, 919, 385, 247, 99, 0x9dbeb5);
  oval(g, 919, 379, 247, 91, 0xa8d0c1, 0x8ab9a7);
  oval(g, 919, 379, 216, 66, 0xc7e7d5, 0x8ab9a7);
  rect(g, 857, 265, 169, 61, 0xffece1, 22, INK);
  rect(g, 853, 254, 177, 26, 0xfff5ec, 11, INK);
  oval(g, 940, 266, 146, 14, 0xb9d8dd);
  line(g, INK, 4, { x: 1008, y: 255 }, { x: 1008, y: 240 }, { x: 997, y: 240 });
  rect(g, 755, 269, 81, 62, 0xedb5aa, 7, INK);
  oval(g, 796, 265, 95, 22, 0xffe9d7, INK);
  oval(g, 797, 265, 60, 9, 0xd8c6cb);
  rect(g, 933, 403, 106, 36, 0x9abb9c, 9, INK);
  rect(g, 940, 409, 91, 23, 0xb1d1af, 6);
}

export const apartment: SceneLayout = {
  rooms: apartmentRooms,
  zones: [
    surface('apartment', 'kitchen', 'floor', 0, 318, 360, 180),
    surface('apartment', 'kitchen', 'counter', 98, 270, 173, 10),
    surface('apartment', 'kitchen', 'table', 35, 345, 72, 10),
    surface('apartment', 'bedroom', 'floor', 360, 340, 360, 158),
    surface('apartment', 'bedroom', 'bed', 412, 282, 173, 28),
    surface('apartment', 'bathroom', 'floor', 720, 328, 360, 170),
    surface('apartment', 'bathroom', 'sink', 753, 266, 78, 10),
    container(CABINET_ID, 30, 179, 57, 64),
    container(FRIDGE_ID, 283, 154, 58, 137),
    container(COOKER_ID, 223, 219, 49, 25),
    container(SAFE_ID, 189, 96, 111, 42),
    ...activityZones(apartmentActivities),
  ],
  props: [
    ...activityProps(apartmentActivities).map((prop) => prop.id === PICTURE_ID
      ? { ...prop, visible: (world: WorldState) => world.props[PICTURE_ID]?.mode !== 1 }
      : prop),
    {
      id: SAFE_ID, name: 'Cofre',
      bounds: { x: 216, y: 87, width: 52, height: 57 },
      visible: (world) => world.props[PICTURE_ID]?.mode === 1,
      dropItem(world, itemId) {
        return applyDiscovery(world, { kind: 'item-dropped-on-prop', propId: SAFE_ID, itemId });
      },
      draw(g, world) {
        if (world.props[SAFE_ID]?.open) {
          rect(g, 185, 90, 119, 55, 0x766087, 7, INK);
          rect(g, 189, 96, 111, 42, 0x5f4a73, 4);
          rect(g, 189, 133, 111, 6, 0xc29bb5, 3);
        } else {
          rect(g, 216, 87, 52, 57, 0xa496b3, 7, INK);
          rect(g, 221, 92, 42, 47, 0xc1b1ca, 5, INK);
          oval(g, 242, 110, 11, 11, 0xfece75, INK);
          rect(g, 240, 113, 4, 9, INK, 2);
        }
      },
    },
    {
      id: CABINET_ID, name: 'Armário',
      bounds: { x: 25, y: 175, width: 66, height: 72 },
      handle: { x: 26, y: 184, width: 44, height: 52 },
      openHandle: { x: 11, y: 178, width: 17, height: 67 },
      draw(g, world) {
        rect(g, 25, 175, 66, 72, 0xac7b7e, 6, INK);
        if (world.props[CABINET_ID]?.open) {
          rect(g, 30, 181, 56, 59, 0x87606a, 5);
          rect(g, 29, 208, 58, 4, 0xd5a28b, 2, INK);
          rect(g, 11, 178, 17, 67, 0xf4c39f, 4, INK);
        } else {
          rect(g, 29, 179, 58, 64, 0xf1c4a2, 4, INK);
          rect(g, 34, 185, 46, 51, 0xf5cfad, 3);
          rect(g, 36, 205, 6, 16, 0xf9e2a5, 3, INK);
        }
      },
    },
    {
      id: FRIDGE_ID, name: 'Geladeira',
      bounds: { x: 277, y: 143, width: 70, height: 156 },
      handle: { x: 276, y: 191, width: 48, height: 70 },
      openHandle: { x: 267, y: 145, width: 14, height: 151 },
      draw(g, world) {
        rect(g, 277, 143, 70, 156, 0x79a993, 12, INK);
        if (world.props[FRIDGE_ID]?.open) {
          rect(g, 282, 151, 60, 140, 0xcde3ca, 7, INK);
          for (const y of [182, 221, 263]) rect(g, 283, y, 58, 4, 0xf5eed4, 1, INK);
          rect(g, 267, 145, 14, 151, 0xb7d8b4, 7, INK);
        } else {
          rect(g, 282, 148, 60, 47, 0xbfdbb6, 8, INK);
          rect(g, 282, 198, 60, 95, 0xacd1ab, 8, INK);
          rect(g, 288, 166, 6, 17, 0xf8d89f, 2, INK);
          rect(g, 288, 213, 6, 25, 0xf8d89f, 2, INK);
          rect(g, 313, 213, 13, 14, 0xffe8b8, 2);
          oval(g, 319, 214, 6, 6, 0xee9a90, INK);
        }
      },
    },
    {
      id: COOKER_ID, name: 'Sanduicheira',
      bounds: { x: 220, y: 205, width: 56, height: 60 },
      handle: { x: 228, y: 247, width: 40, height: 17 },
      draw(g) {
        rect(g, 220, 214, 56, 49, 0xf0ac94, 10, INK);
        rect(g, 225, 220, 46, 28, 0x694f68, 7, INK);
        rect(g, 229, 222, 38, 18, 0xa07686, 5);
        rect(g, 228, 247, 30, 14, 0xffddb0, 6, INK);
        for (const x of [237, 243, 249]) {
          line(g, INK, 1.6, { x, y: 257 }, { x: x - 1, y: 254 }, { x: x + 1, y: 251 });
        }
        oval(g, 264, 251, 5, 5, 0xfbd28b, INK);
      },
    },
  ],
  draw(g, world) {
    kitchen(g, world);
    bedroom(g, world);
    bathroom(g, world);
    for (const x of [357, 717]) rect(g, x, 0, 6, 500, 0xc3959e);
  },
};
