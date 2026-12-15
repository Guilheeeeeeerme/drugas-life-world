import { createResidents } from '../characters/characters';
import { activityItems, ELEVATOR_ID, initialActivityProps, shelfStock } from '../content/activities';
import { SALON_CHAIR_IDS, SALON_FITTING_ID, SALON_WASH_ID, salonClothes, salonDyes, salonTools } from '../content/avatarCatalog';
import { careItems, initialCareProps } from '../content/careActivities';
import { initialSchoolProps, schoolItems } from '../content/schoolActivities';
import { initialDiscoveryProps } from './secrets';
import type { BuildingId, WorldItem, WorldState } from './types';

export const CABINET_ID = 'apartment-kitchen-cabinet';
export const FRIDGE_ID = 'apartment-kitchen-fridge';
export const COOKER_ID = 'apartment-kitchen-cooker';

function looseItem(id: string, kind: string, building: BuildingId, roomId: string, surfaceId: string, x: number, y = 0): WorldItem {
  return { id, kind, placement: { kind: 'surface', building, roomId, surfaceId, x, y } };
}

export function createInitialWorld(): WorldState {
  return {
    screen: 'title',
    soundEnabled: true,
    characters: createResidents(),
    items: {
      'apartment-backpack': looseItem('apartment-backpack', 'backpack', 'apartment', 'kitchen', 'floor', 282, 59),
      'apartment-backpack-token': { id: 'apartment-backpack-token', kind: 'token', placement: { kind: 'container', containerId: 'apartment-backpack', x: 0, y: -13 } },
      'apartment-cardboard-box': looseItem('apartment-cardboard-box', 'cardboard-box', 'apartment', 'bedroom_main', 'floor', 274, 106),
      'apartment-cap': looseItem('apartment-cap', 'cap', 'apartment', 'kitchen', 'floor', 114, 64),
      'lia-beret': { id: 'lia-beret', kind: 'beret', placement: { kind: 'worn', characterId: 'lia', slot: 'head' } },
      'apartment-bread': looseItem('apartment-bread', 'bread', 'apartment', 'kitchen', 'counter', 39),
      'apartment-cheese': looseItem('apartment-cheese', 'cheese', 'apartment', 'kitchen', 'counter', 92),
      'apartment-apple': { id: 'apartment-apple', kind: 'apple', placement: { kind: 'container', containerId: FRIDGE_ID, x: 31, y: 68 } },
      'apartment-mug': { id: 'apartment-mug', kind: 'mug', placement: { kind: 'container', containerId: CABINET_ID, x: 28, y: 58 } },
      'market-mug': looseItem('market-mug', 'mug', 'market', 'shop', 'lower-shelf', 139),
      ...Object.fromEntries([...shelfStock, ...activityItems, ...schoolItems, ...careItems].map((item) => [item.id, item])),
      ...Object.fromEntries([
        ...salonDyes.map(({ id }, index) => looseItem('salon-dye-' + id, 'dye-' + id, 'salon', 'style', 'dyes', 27 + 54 * index)),
        ...salonTools.map(({ id }, index) => looseItem('salon-' + id, id, 'salon', 'style', 'tools', 31 + 60 * index)),
        ...salonClothes.map(({ id }, index) =>
          looseItem('salon-outfit-' + id, id, 'salon', 'costumes', 'rack-' + Math.floor(index / 5), 34 + 61 * (index % 5))),
      ].map((item) => [item.id, item])),
    },
    props: {
      ...initialActivityProps(),
      ...initialDiscoveryProps(),
      ...initialSchoolProps(),
      ...initialCareProps(),
      [CABINET_ID]: { kind: 'cabinet', open: false },
      [FRIDGE_ID]: { kind: 'fridge', open: false },
      [COOKER_ID]: { kind: 'cooker' },
      [ELEVATOR_ID]: { kind: 'elevator', mode: 0 },
      [SALON_CHAIR_IDS[0]]: { kind: 'salon-chair' },
      [SALON_CHAIR_IDS[1]]: { kind: 'salon-chair' },
      [SALON_WASH_ID]: { kind: 'salon-wash' },
      [SALON_FITTING_ID]: { kind: 'salon-fitting', open: true },
    },
    decor: {},
    secrets: {},
    gifts: { claimedGiftIds: [], dayOffset: 0, packages: {} },
  };
}
