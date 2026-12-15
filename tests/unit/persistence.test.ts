import { describe, expect, it, vi } from 'vitest';
import { createInitialWorld } from '../../src/world/initial';
import { cityPack } from '../../src/world/packs';
import {
  loadWorld,
  loadWorldWithOutcome,
  saveWorld,
  saveWorldWithOutcome,
  WORLD_BACKUP_KEY,
  WORLD_QUARANTINE_KEY,
  WORLD_SAVE_KEY,
} from '../../src/world/persistence';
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
    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 3, world: previous }));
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
    expect(restored.characters[avatar.id].placement).toEqual(avatar.placement);
    expect(restored.gifts.claimedGiftIds).toEqual(world.gifts.claimedGiftIds);
    expect(restored.gifts.lastClaimDay).toBe(world.gifts.lastClaimDay);
    expect(restored.soundEnabled).toBe(false);
    expect(restored.props[cabinet].open).toBe(false);
    expect(restored.secrets).toEqual(world.secrets);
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

function legacyWorld(world: WorldState): Record<string, unknown> {
  const legacy = JSON.parse(JSON.stringify(world)) as Record<string, unknown>;
  delete (legacy.gifts as Record<string, unknown>).dayOffset;
  return legacy;
}

describe('schema two persistence outcomes', () => {
  it('migrates legacy bedroom placements, decor keys and gift clock before promotion', () => {
    const storage = new MemoryStorage();
    const legacy = legacyWorld({
      ...createInitialWorld(),
      characters: {
        lia: {
          ...createInitialWorld().characters.lia,
          placement: { kind: 'room', building: 'apartment', roomId: 'bedroom', x: 180, y: 319 },
        },
      },
      items: {
        box: {
          id: 'box', kind: 'cardboard-box',
          placement: { kind: 'surface', building: 'apartment', roomId: 'bedroom', surfaceId: 'floor', x: 274, y: 106 },
        },
      },
      decor: {
        bedroom: { wallId: 'night-wall', furniture: { bed: { catalogId: 'rose-bed', x: 180, y: 328, mirrored: true } } },
      },
    });
    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 1, world: legacy }));

    const result = loadWorldWithOutcome(storage);
    expect(result.outcome).toBe('migrated');
    expect(result.world.characters.lia.placement).toMatchObject({ roomId: 'bedroom_main' });
    expect(result.world.items.box.placement).toMatchObject({ roomId: 'bedroom_main' });
    expect(result.world.decor['apartment:bedroom_main']).toEqual({
      wallId: 'night-wall', furniture: { bed: { catalogId: 'rose-bed', x: 180, y: 328, mirrored: true } },
    });
    expect(result.world.decor.bedroom).toBeUndefined();
    expect(result.world.gifts).toMatchObject({ dayOffset: 0 });
    expect(JSON.parse(storage.getItem(WORLD_SAVE_KEY)!).schemaVersion).toBe(2);
    expect(JSON.parse(storage.getItem(WORLD_BACKUP_KEY)!).schemaVersion).toBe(1);
  });

  it('reports ok for current saves and reset_initial when no candidate exists', () => {
    const storage = new MemoryStorage();
    expect(loadWorldWithOutcome(storage)).toMatchObject({ outcome: 'reset_initial', world: createInitialWorld() });
    const world = createInitialWorld();
    expect(saveWorldWithOutcome(storage, world)).toBe('ok');
    expect(loadWorldWithOutcome(storage)).toEqual({ outcome: 'ok', world });
  });

  it('quarantines a rejected primary, recovers the backup, and promotes it', () => {
    const storage = new MemoryStorage();
    const previous = { ...createInitialWorld(), screen: 'market' } satisfies WorldState;
    expect(saveWorld(storage, previous)).toBe(true);
    expect(saveWorld(storage, { ...previous, screen: 'apartment' })).toBe(true);
    storage.setItem(WORLD_SAVE_KEY, '{');

    expect(loadWorldWithOutcome(storage)).toEqual({ outcome: 'recovered_backup', world: previous });
    expect(storage.getItem(WORLD_QUARANTINE_KEY)).toBe('{');
    expect(JSON.parse(storage.getItem(WORLD_SAVE_KEY)!).world.screen).toBe('market');
  });

  it('distinguishes future schema and malformed validation failures with no backup', () => {
    const future = new MemoryStorage();
    future.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 3, world: createInitialWorld() }));
    expect(loadWorldWithOutcome(future)).toMatchObject({ outcome: 'schema_reject', world: createInitialWorld() });
    expect(future.getItem(WORLD_QUARANTINE_KEY)).toContain('"schemaVersion":3');

    const malformed = new MemoryStorage();
    malformed.setItem(WORLD_SAVE_KEY, '{');
    expect(loadWorldWithOutcome(malformed).outcome).toBe('validation_fail');

    const invalid = new MemoryStorage();
    invalid.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 2, world: { ...createInitialWorld(), soundEnabled: 'yes' } }));
    expect(loadWorldWithOutcome(invalid).outcome).toBe('validation_fail');
  });

  it('returns write_failed with the migrated candidate when promotion cannot be written', () => {
    const storage = new MemoryStorage();
    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 1, world: legacyWorld(createInitialWorld()) }));
    storage.failWriteKey = WORLD_SAVE_KEY;
    const result = loadWorldWithOutcome(storage);
    expect(result.outcome).toBe('write_failed');
    expect(result.world.gifts).toMatchObject({ dayOffset: 0 });
    expect(JSON.parse(storage.getItem(WORLD_SAVE_KEY)!).schemaVersion).toBe(1);
  });

  it('does not change primary or backup after invalid writes or quota failures', () => {
    const storage = new MemoryStorage();
    const previous = createInitialWorld();
    expect(saveWorld(storage, previous)).toBe(true);
    const primary = storage.getItem(WORLD_SAVE_KEY);
    const backup = storage.getItem(WORLD_BACKUP_KEY);
    const invalid = { ...previous, items: { box: boxedItem('box', 'box') } };

    expect(saveWorldWithOutcome(storage, invalid)).toBe('validation_fail');
    expect(storage.getItem(WORLD_SAVE_KEY)).toBe(primary);
    expect(storage.getItem(WORLD_BACKUP_KEY)).toBe(backup);

    storage.failWriteKey = WORLD_SAVE_KEY;
    expect(saveWorldWithOutcome(storage, { ...previous, screen: 'map' })).toBe('write_failed');
    expect(storage.getItem(WORLD_SAVE_KEY)).toBe(primary);
    expect(storage.getItem(WORLD_BACKUP_KEY)).toBe(backup);
  });

  it('warns above 512 KiB and rejects envelopes above 1 MiB', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const storage = new MemoryStorage();
    const large = createInitialWorld();
    large.characters.lia.appearance.note = 'x'.repeat(520 * 1024);
    expect(saveWorldWithOutcome(storage, large)).toBe('ok');
    expect(warning).toHaveBeenCalledOnce();

    const primary = storage.getItem(WORLD_SAVE_KEY);
    large.characters.lia.appearance.note = 'x'.repeat(1024 * 1024);
    expect(saveWorldWithOutcome(storage, large)).toBe('validation_fail');
    expect(storage.getItem(WORLD_SAVE_KEY)).toBe(primary);
    warning.mockRestore();
  });

  it('loads known rooms when their pack is disabled for presentation', () => {
    const storage = new MemoryStorage();
    const world = createInitialWorld();
    expect(saveWorldWithOutcome(storage, world)).toBe('ok');
    const disabled = { ...structuredClone(cityPack), enabled: false };
    expect(loadWorldWithOutcome(storage, [disabled])).toEqual({ outcome: 'ok', world });
  });
});
