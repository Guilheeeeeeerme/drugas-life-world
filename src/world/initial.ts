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
    characters: {},
    items: {
      'apartment-bread': looseItem('apartment-bread', 'bread', 'apartment', 'kitchen', 'counter', 39),
      'apartment-cheese': looseItem('apartment-cheese', 'cheese', 'apartment', 'kitchen', 'counter', 92),
      'apartment-apple': { id: 'apartment-apple', kind: 'apple', placement: { kind: 'container', containerId: FRIDGE_ID, x: 31, y: 68 } },
      'apartment-mug': { id: 'apartment-mug', kind: 'mug', placement: { kind: 'container', containerId: CABINET_ID, x: 28, y: 58 } },
      'market-bread': looseItem('market-bread', 'bread', 'market', 'shop', 'middle-shelf', 42),
      'market-cheese': looseItem('market-cheese', 'cheese', 'market', 'shop', 'middle-shelf', 94),
      'market-egg': looseItem('market-egg', 'egg', 'market', 'shop', 'middle-shelf', 160),
      'market-apple': looseItem('market-apple', 'apple', 'market', 'shop', 'upper-shelf', 27),
      'market-apple-2': looseItem('market-apple-2', 'apple', 'market', 'shop', 'upper-shelf', 65),
      'market-mug': looseItem('market-mug', 'mug', 'market', 'shop', 'lower-shelf', 139),
    },
    props: {
      [CABINET_ID]: { kind: 'cabinet', open: false },
      [FRIDGE_ID]: { kind: 'fridge', open: false },
      [COOKER_ID]: { kind: 'cooker' },
    },
    decor: {},
    secrets: {},
    gifts: { claimedGiftIds: [], packages: {} },
  };
}
