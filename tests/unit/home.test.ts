import { describe, expect, it } from 'vitest';
import { activeApartmentRooms, apartmentRooms } from '../../src/decor/editor';
import { apartment } from '../../src/game/scenes/apartment';
import { createInitialWorld } from '../../src/world/initial';
import { activateProp } from '../../src/world/interactions';
import { loadWorldWithOutcome, WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

describe('two-band home', () => {
  it('lists six canonical rooms and toggles the active three-room band through the elevator', () => {
    expect(apartmentRooms.map(({ id }) => id)).toEqual(['living', 'kitchen', 'garden', 'bedroom_main', 'bedroom_kids', 'bathroom']);
    const initial = createInitialWorld();
    expect(initial.props['apartment-elevator']).toEqual({ kind: 'elevator', mode: 0 });
    expect(activeApartmentRooms(initial).map(({ id }) => id)).toEqual(['living', 'kitchen', 'garden']);

    const upper = activateProp(initial, 'apartment-elevator');
    expect(upper.props['apartment-elevator'].mode).toBe(1);
    expect(activeApartmentRooms(upper).map(({ id }) => id)).toEqual(['bedroom_main', 'bedroom_kids', 'bathroom']);
    expect(activateProp(upper, 'apartment-elevator').props['apartment-elevator'].mode).toBe(0);
  });

  it('keeps drop zones and props inside their own band', () => {
    expect(apartment.bands).toHaveLength(2);
    for (const band of apartment.bands ?? []) {
      const roomIds = new Set(band.rooms.map(({ id }) => id));
      expect(roomIds.size).toBe(3);
      for (const zone of band.zones) {
        if (zone.kind === 'surface') expect(roomIds.has(zone.roomId)).toBe(true);
      }
      expect(band.props.filter(({ id }) => id === 'apartment-elevator')).toHaveLength(1);
    }
    expect(apartment.bands?.[0].props.some(({ id }) => id === 'apartment-secret-safe')).toBe(true);
    expect(apartment.bands?.[1].props.some(({ id }) => id === 'apartment-secret-safe')).toBe(false);
  });

  it('migrates a legacy bedroom resident onto the upper band', () => {
    const storage = new MemoryStorage();
    const legacy: WorldState = {
      ...createInitialWorld(),
      screen: 'apartment',
      characters: {
        lia: {
          ...createInitialWorld().characters.lia,
          placement: { kind: 'room', building: 'apartment', roomId: 'bedroom', x: 180, y: 319 },
        },
      },
    };
    delete legacy.props['apartment-elevator'];
    storage.setItem(WORLD_SAVE_KEY, JSON.stringify({ schemaVersion: 1, world: legacy }));

    const result = loadWorldWithOutcome(storage);
    expect(result.outcome).toBe('migrated');
    expect(result.world.characters.lia.placement).toMatchObject({ roomId: 'bedroom_main' });
    expect(result.world.props['apartment-elevator'].mode).toBe(1);
  });
});
