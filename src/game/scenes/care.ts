import { applyCareDrop, careActivities, CARE_BED_ID, CARE_BOWL_ID } from '../../content/careActivities';
import { hexToPhaserColor, roomPalette } from '../../style/tokens';
import type { WorldState } from '../../world/types';
import { activityProps, activityZones } from './activityArt';
import { CREAM, INK, interior, oval, plant, rect, surface, windowArt, type SceneLayout, type SceneProp } from './layout';

function careProps(): SceneProp[] {
  return activityProps(careActivities).map((prop) => {
    if (prop.id === CARE_BED_ID) {
      return {
        ...prop,
        dropItem(world, itemId) { return applyCareDrop(world, itemId, CARE_BED_ID); },
        draw(g) {
          rect(g, 400, 278, 170, 66, 0x9f7ca5, 14, INK);
          rect(g, 410, 260, 150, 61, 0xe4d6eb, 12, INK);
          rect(g, 419, 270, 49, 31, CREAM, 8, INK);
          rect(g, 474, 278, 76, 35, 0xa9cbd4, 8, INK);
          rect(g, 410, 335, 13, 36, 0x6f5b72, 3, INK);
          rect(g, 548, 335, 13, 36, 0x6f5b72, 3, INK);
        },
      };
    }
    if (prop.id === CARE_BOWL_ID) {
      return {
        ...prop,
        reactionItemId: 'care-pet',
        dropItem(world, itemId) { return applyCareDrop(world, itemId, CARE_BOWL_ID); },
        draw(g, world) {
          oval(g, 870, 329, 80, 30, 0x9b7188, INK);
          oval(g, 870, 319, 69, 22, world.props[CARE_BOWL_ID]?.mode === 1 ? 0xd6b574 : CREAM, INK);
          if (world.props[CARE_BOWL_ID]?.mode === 1) {
            for (const x of [851, 870, 889]) oval(g, x, 313, 8, 8, 0x9c6c54, INK);
          }
        },
      };
    }
    return prop;
  });
}

export const care: SceneLayout = {
  rooms: [
    { id: 'lobby', name: 'Recepção', icon: '🔔', x: 0 },
    { id: 'clinic', name: 'Clínica', icon: '🩹', x: 360 },
    { id: 'vet', name: 'Veterinário', icon: '🐾', x: 720 },
  ],
  zones: [
    surface('care', 'lobby', 'floor', 0, 318, 360, 180),
    surface('care', 'clinic', 'floor', 360, 318, 360, 180),
    surface('care', 'clinic', 'care-tray', 385, 260, 170, 12),
    surface('care', 'vet', 'floor', 720, 318, 360, 180),
    surface('care', 'vet', 'care-tray', 760, 260, 170, 12),
    ...activityZones(careActivities),
  ],
  props: careProps(),
  draw(g, _world) {
    for (const [index, palette] of ['living', 'bathroom', 'garden'].entries()) {
      const c = roomPalette(palette);
      const x = index * 360;
      interior(g, x, hexToPhaserColor(c.wall), hexToPhaserColor(c.trim), hexToPhaserColor(c.floor));
      rect(g, x + 354, 0, 6, 500, 0x8c718c);
    }
    windowArt(g, 232, 76, 83, 85);
    rect(g, 37, 271, 126, 80, 0xb3899e, 10, INK);
    rect(g, 47, 258, 106, 20, CREAM, 7, INK);
    oval(g, 98, 245, 20, 20, 0xf0c878, INK);
    rect(g, 590, 116, 77, 102, 0xa9c7bd, 9, INK);
    rect(g, 600, 129, 57, 70, CREAM, 5, INK);
    oval(g, 629, 160, 21, 21, 0xd5999f, INK);
    rect(g, 385, 260, 170, 18, 0x9c7c90, 5, INK);
    rect(g, 760, 260, 170, 18, 0x809d88, 5, INK);
    for (const x of [752, 815, 958, 1021]) rect(g, x, 187, 8, 118, CREAM, 3, INK);
    rect(g, 738, 224, 300, 10, CREAM, 3, INK);
    plant(g, 1000, 393);
  },
};
