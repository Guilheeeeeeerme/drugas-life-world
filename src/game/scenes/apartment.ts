import type Phaser from 'phaser';
import { apartmentActivities, PICTURE_ID } from '../../content/activities';
import { apartmentRooms } from '../../decor/editor';
import { hexToPhaserColor, paletteColor, roomPalette } from '../../style/tokens';
import { CABINET_ID, COOKER_ID, FRIDGE_ID } from '../../world/initial';
import { decorKey } from '../../world/packs';
import { applyDiscovery, SAFE_ID } from '../../world/secrets';
import type { RoomDecor, WorldState } from '../../world/types';
import { activityProps, activityZones } from './activityArt';
import { decorateInterior } from './decorArt';
import { INK, container, interior, line, oval, plant, rect, surface, windowArt, type SceneLayout } from './layout';

type Graphics = Phaser.GameObjects.Graphics;
const P = (name: string) => hexToPhaserColor(paletteColor(name));
const room = (id: string) => {
  const c = roomPalette(id);
  return { wall: hexToPhaserColor(c.wall), trim: hexToPhaserColor(c.trim), floor: hexToPhaserColor(c.floor) };
};

function paintRoom(g: Graphics, x: number, id: string, decor: RoomDecor | undefined, bareWall?: (g: Graphics) => void): void {
  const c = room(id);
  if (decor?.wallId || decor?.floorId) {
    decorateInterior(g, x, [c.wall, c.trim, c.floor], decor);
    return;
  }
  interior(g, x, c.wall, c.trim, c.floor);
  bareWall?.(g);
}

function kitchen(g: Graphics, world: WorldState): void {
  paintRoom(g, 0, 'kitchen', world.decor[decorKey('apartment', 'kitchen')], (graphics) => {
    for (let x = 15; x < 359; x += 24) {
      for (let y = 25; y < 290; y += 25) oval(graphics, x, y, 2.5, 2.5, P('accent'), undefined, 1);
    }
  });
  oval(g, 170, 391, 272, 114, room('kitchen').floor);
  oval(g, 170, 381, 272, 101, P('woodLight'), 'prop');
  oval(g, 170, 381, 244, 81, P('mapCream'), 'prop');
  oval(g, 174, 319, 301, 31, P('wood'));
  rect(g, 93, 263, 184, 57, P('emerald'), 7, 'prop');
  rect(g, 98, 277, 78, 35, P('mint'), 4, 'prop');
  rect(g, 179, 277, 89, 35, P('mint'), 4, 'prop');
  rect(g, 135, 286, 12, 4, P('windowGlow'), 2, 'prop');
  rect(g, 214, 286, 12, 4, P('windowGlow'), 2, 'prop');
  rect(g, 86, 265, 195, 12, P('highlight'), 5, 'prop');
  plant(g, 329, 341);
  rect(g, 27, 418, 72, 35, P('plum'), 13, 'prop');
  rect(g, 25, 412, 76, 16, P('accent'), 6, 'prop');
  oval(g, 295, 457, 55, 17, P('woodLight'));
  oval(g, 295, 449, 47, 14, P('mapCream'), 'prop');
}

function bedroom(g: Graphics, world: WorldState): void {
  paintRoom(g, 360, 'bedroom_main', world.decor[decorKey('apartment', 'bedroom_main')]);
  rect(g, 573, 83, 81, 107, P('woodLight'), 7, 'prop');
  rect(g, 580, 90, 67, 93, P('accent'), 4);
  oval(g, 612, 118, 24, 29, P('windowGlow'));
  oval(g, 620, 113, 18, 22, P('accent'));
  for (const x of [590, 633, 616]) oval(g, x, x === 616 ? 155 : 137, 4, 4, P('cream'));
  oval(g, 525, 386, 248, 91, P('plum'));
  oval(g, 525, 378, 248, 85, P('accent'), 'prop');
  oval(g, 525, 378, 208, 60, P('dusk'), 'prop');
  rect(g, 403, 231, 196, 111, P('rose'), 17, 'prop');
  rect(g, 413, 249, 173, 75, P('cream'), 13, 'prop');
  rect(g, 425, 255, 57, 32, P('rose'), 12, 'prop');
  rect(g, 484, 258, 102, 70, P('accent'), 15, 'prop');
  for (let x = 501; x < 585; x += 19) {
    for (let y = 269; y < 325; y += 14) oval(g, x, y, 4, 4, P('highlight'));
  }
  rect(g, 402, 320, 197, 24, P('rose'), 6, 'prop');
  rect(g, 419, 340, 12, 15, P('wood'), 3, 'prop');
  rect(g, 570, 340, 12, 15, P('wood'), 3, 'prop');
  rect(g, 615, 272, 65, 55, P('woodLight'), 7, 'prop');
  rect(g, 621, 277, 53, 19, P('mapCream'), 4, 'prop');
  rect(g, 642, 283, 13, 4, P('rose'), 2, 'prop');
}

function bathroom(g: Graphics, world: WorldState): void {
  paintRoom(g, 720, 'bathroom', world.decor[decorKey('apartment', 'bathroom')], (graphics) => {
    for (let x = 736; x < 1080; x += 30) line(graphics, P('mint'), 1, { x, y: 15 }, { x, y: 299 });
    for (let y = 35; y < 299; y += 27) line(graphics, P('mint'), 1, { x: 720, y }, { x: 1080, y });
  });
  windowArt(g, 766, 108, 70, 69);
  oval(g, 919, 385, 247, 99, P('emerald'));
  oval(g, 919, 379, 247, 91, P('mint'), 'prop');
  oval(g, 919, 379, 216, 66, P('highlight'), 'prop');
  rect(g, 857, 265, 169, 61, P('cream'), 22, 'prop');
  rect(g, 853, 254, 177, 26, P('highlight'), 11, 'prop');
  oval(g, 940, 266, 146, 14, P('windowSky'));
  line(g, 'prop', 4, { x: 1008, y: 255 }, { x: 1008, y: 240 }, { x: 997, y: 240 });
  rect(g, 755, 269, 81, 62, P('rose'), 7, 'prop');
  oval(g, 796, 265, 95, 22, P('cream'), 'prop');
  oval(g, 797, 265, 60, 9, P('dusk'));
  line(g, 'prop', 3, { x: 799, y: 261 }, { x: 799, y: 249 }, { x: 792, y: 249 });
  plant(g, 1052, 343);
}

export const apartment: SceneLayout = {
  rooms: apartmentRooms,
  zones: [
    surface('apartment', 'kitchen', 'floor', 0, 318, 360, 180),
    surface('apartment', 'kitchen', 'counter', 98, 270, 173, 10),
    surface('apartment', 'kitchen', 'table', 35, 345, 72, 10),
    surface('apartment', 'bedroom_main', 'floor', 360, 340, 360, 158),
    surface('apartment', 'bedroom_main', 'bed', 412, 282, 173, 28),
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
        rect(g, 25, 175, 66, 72, P('wood'), 6, 'prop');
        if (world.props[CABINET_ID]?.open) {
          rect(g, 30, 181, 56, 59, P('trim'), 5);
          rect(g, 29, 208, 58, 4, P('woodLight'), 2, 'prop');
          rect(g, 11, 178, 17, 67, P('mapCream'), 4, 'prop');
        } else {
          rect(g, 29, 179, 58, 64, P('woodLight'), 4, 'prop');
          rect(g, 34, 185, 46, 51, P('highlight'), 3);
          rect(g, 36, 205, 6, 16, P('windowGlow'), 3, 'prop');
        }
      },
    },
    {
      id: FRIDGE_ID, name: 'Geladeira',
      bounds: { x: 277, y: 143, width: 70, height: 156 },
      handle: { x: 276, y: 191, width: 48, height: 70 },
      openHandle: { x: 267, y: 145, width: 14, height: 151 },
      draw(g, world) {
        rect(g, 277, 143, 70, 156, P('emerald'), 12, 'prop');
        if (world.props[FRIDGE_ID]?.open) {
          rect(g, 282, 151, 60, 140, P('mint'), 7, 'prop');
          for (const y of [182, 221, 263]) rect(g, 283, y, 58, 4, P('cream'), 1, 'prop');
          rect(g, 267, 145, 14, 151, P('mint'), 7, 'prop');
        } else {
          rect(g, 282, 148, 60, 47, P('mint'), 8, 'prop');
          rect(g, 282, 198, 60, 95, P('emerald'), 8, 'prop');
          rect(g, 288, 166, 6, 17, P('windowGlow'), 2, 'prop');
          rect(g, 288, 213, 6, 25, P('windowGlow'), 2, 'prop');
          rect(g, 313, 213, 13, 14, P('highlight'), 2);
          oval(g, 319, 214, 6, 6, P('rose'), 'prop');
        }
      },
    },
    {
      id: COOKER_ID, name: 'Sanduicheira',
      bounds: { x: 220, y: 205, width: 56, height: 60 },
      handle: { x: 228, y: 247, width: 40, height: 17 },
      draw(g) {
        rect(g, 220, 214, 56, 49, P('plum'), 10, 'prop');
        rect(g, 225, 220, 46, 28, P('trim'), 7, 'prop');
        rect(g, 229, 222, 38, 18, P('accent'), 5);
        rect(g, 228, 247, 30, 14, P('windowGlow'), 6, 'prop');
        for (const x of [237, 243, 249]) {
          line(g, 'prop', 1.6, { x, y: 257 }, { x: x - 1, y: 254 }, { x: x + 1, y: 251 });
        }
        oval(g, 264, 251, 5, 5, P('highlight'), 'prop');
      },
    },
  ],
  draw(g, world) {
    kitchen(g, world);
    bedroom(g, world);
    bathroom(g, world);
    for (const x of [357, 717]) rect(g, x, 0, 6, 500, P('rose'));
  },
};
