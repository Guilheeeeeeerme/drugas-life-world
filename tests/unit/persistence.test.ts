import { describe, expect, it } from 'vitest';
import { createInitialWorld } from '../../src/world/initial';
import { loadWorld, saveWorld, WORLD_SAVE_KEY } from '../../src/world/persistence';
import { restoreWorld } from '../../src/world/restore';
import { createWorldStore } from '../../src/world/store';
import type { Character, WorldItem, WorldState } from '../../src/world/types';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  failWriteKey?: string;

  get length(): number { return this.values.size; }
  clear(): void { this.values.clear(); }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string): void { this.values.delete(key); }
  setItem(key: string, value: string): void {
    if (key === this.failWriteKey) throw new DOMException('Storage quota reached', 'QuotaExceededError');
    this.values.set(key, value);
  }
}

const cabinet = 'apartment-kitchen-cabinet';

function boxedItem(id: string, containerId: string): WorldItem {
  return { id, kind: 'box', placement: { kind: 'container', containerId, x: 0, y: 0 } };
}

const invalidItemPlacements = [
  ['a missing hand owner', {
    toy: { id: 'toy', kind: 'toy', placement: { kind: 'hand', characterId: 'missing', slot: 'left' } },
  }],
  ['a missing clothing owner', {
    hat: { id: 'hat', kind: 'hat', placement: { kind: 'worn', characterId: 'missing', slot: 'head' } },
  }],
  ['an item inside itself', { box: boxedItem('box', 'box') }],
  ['a cycle between containers', { outer: boxedItem('outer', 'inner'), inner: boxedItem('inner', 'outer') }],
] satisfies [string, WorldState['items']][];

describe('local world saves', () => {
  it('loads_last_valid_world_when_latest_is_corrupt', () => {
    const storage = new MemoryStorage();
    const previous = { ...createInitialWorld(), screen: 'market' } satisfies WorldState;
    expect(saveWorld(storage, previous)).toBe(true);
    expect(saveWorld(storage, { ...previous, screen: 'apartment' })).toBe(true);

    storage.setItem(WORLD_SAVE_KEY, '{');
    expect(loadWorld(storage)).toEqual(previous);
    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 1, world: { ...previous, props: { [cabinet]: { kind: 'cabinet', open: 'yes' } } } }));
    expect(loadWorld(storage)).toEqual(previous);
    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 2, world: previous }));
    expect(loadWorld(storage)).toEqual(previous);
  });

  it.each(invalidItemPlacements)('recovers the backup when the primary has %s', (_description, items) => {
    const storage = new MemoryStorage();
    const previous = { ...createInitialWorld(), screen: 'market' } satisfies WorldState;
    const corrupt: WorldState = { ...previous, screen: 'apartment', items };
    expect(saveWorld(storage, previous)).toBe(true);

    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 1, world: corrupt }));
    expect(loadWorld(storage)).toEqual(previous);
    expect(saveWorld(storage, corrupt)).toBe(false);

    expect(saveWorld(storage, { ...previous, screen: 'map' })).toBe(true);
    storage.removeItem(WORLD_SAVE_KEY);
    expect(loadWorld(storage)).toEqual(previous);
  });

  it('loads portable containers nested in a prop container', () => {
    const storage = new MemoryStorage();
    const world: WorldState = {
      ...createInitialWorld(),
      items: { outer: boxedItem('outer', cabinet), inner: boxedItem('inner', 'outer') },
    };

    expect(saveWorld(storage, world)).toBe(true);
    expect(loadWorld(storage)).toEqual(world);
  });

  it('retains_previous_save_on_quota_error', () => {
    const storage = new MemoryStorage();
    const previous = { ...createInitialWorld(), soundEnabled: false };
    expect(saveWorld(storage, previous)).toBe(true);

    storage.failWriteKey = WORLD_SAVE_KEY;
    const store = createWorldStore(loadWorld(storage));
    store.subscribe((world) => { expect(saveWorld(storage, world)).toBe(false); });
    store.update((world) => ({ ...world, screen: 'map' }));

    expect(store.read().screen).toBe('map');
    expect(loadWorld(storage)).toEqual(previous);
    storage.removeItem(WORLD_SAVE_KEY);
    expect(loadWorld(storage)).toEqual(previous);
  });

  it('restore_keeps_custom_avatars_and_claimed_gifts', () => {
    const initial = createInitialWorld();
    const avatar: Character = {
      id: 'custom-lu', name: 'Lu', custom: true, expression: 'surprise',
      appearance: { skin: 'skin-03', hair: 'hair-07', outfit: 'outfit-02' },
      placement: { kind: 'room', building: 'market', roomId: 'shop', x: 30, y: 40 },
    };
    const world: WorldState = {
      ...initial,
      soundEnabled: false,
      characters: { [avatar.id]: avatar },
      props: { ...initial.props, [cabinet]: { ...initial.props[cabinet], open: true } },
      gifts: { ...initial.gifts, claimedGiftIds: ['crown', 'toy-camera'], lastClaimDay: '2026-12-14' },
      secrets: { key: true },
    };

    const restored = restoreWorld(world);
    expect(Object.keys(restored.characters)).toEqual([...Object.keys(createInitialWorld().characters), avatar.id]);
    expect(restored.characters[avatar.id].id).toBe(avatar.id);
    expect(restored.characters[avatar.id].appearance).toEqual(avatar.appearance);
    expect(restored.characters[avatar.id].placement).toEqual({ kind: 'drawer' });
    expect(restored.gifts.claimedGiftIds).toEqual(world.gifts.claimedGiftIds);
    expect(restored.gifts.lastClaimDay).toBe(world.gifts.lastClaimDay);
    expect(restored.soundEnabled).toBe(false);
    expect(restored.props[cabinet].open).toBe(false);
    expect(restored.secrets).toEqual({});
  });

  it('notifies subscribers only when an update changes the state', () => {
    const initial = createInitialWorld();
    const store = createWorldStore(initial);
    const observed: WorldState[] = [];
    const unsubscribe = store.subscribe((world) => observed.push(world));

    store.update((world) => world);
    store.update((world) => ({ ...world, screen: 'map' }));
    unsubscribe();
    store.update((world) => ({ ...world, screen: 'market' }));

    expect(observed).toEqual([{ ...initial, screen: 'map' }]);
    expect(store.read().screen).toBe('market');
  });
});
