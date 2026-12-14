import type { WorldState } from './types';

export function createInitialWorld(): WorldState {
  return {
    screen: 'title',
    soundEnabled: true,
    characters: {},
    items: {},
    props: { 'apartment-kitchen-cabinet': { kind: 'cabinet', open: false } },
    decor: {},
    secrets: {},
    gifts: { claimedGiftIds: [], packages: {} },
  };
}
