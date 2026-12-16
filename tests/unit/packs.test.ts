import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { editRoom } from '../../src/decor/editor';
import { createInitialWorld } from '../../src/world/initial';
import {
  cityPack,
  decorKey,
  enabledPackBuildings,
  isKnownRoom,
  parseDecorKey,
  validatePackManifest,
} from '../../src/world/packs';

const expectedRooms = {
  apartment: ['living', 'kitchen', 'garden', 'bedroom_main', 'bedroom_kids', 'bathroom'],
  market: ['shop'],
  salon: ['style', 'costumes'],
  post: ['mailroom'],
  school: ['classroom', 'lockers', 'lab'],
  care: ['lobby', 'clinic', 'vet'],
} as const;

describe('City pack manifest', () => {
  it('freezes every City building and room with unique IDs and existing fixture references', () => {
    expect(cityPack).toMatchObject({ packId: 'city', schemaVersion: 1, enabled: true });
    expect(Object.fromEntries(cityPack.buildings.map(({ id, rooms }) => [id, rooms]))).toEqual(expectedRooms);
    expect(new Set(cityPack.buildings.map(({ id }) => id)).size).toBe(cityPack.buildings.length);
    for (const building of cityPack.buildings) {
      expect(new Set(building.rooms).size).toBe(building.rooms.length);
    }
    expect(cityPack.fixtures).toEqual(['initial-world', 'after-sandwich', 'after-restore-keeps-decor']);
    for (const fixture of cityPack.fixtures) {
      expect(existsSync(join('shared', 'fixtures', `${fixture}.json`)), fixture).toBe(true);
    }
    expect(cityPack.buildings[0].navigation).toEqual({ kind: 'floor-bands', elevatorPropId: 'apartment-elevator' });
    expect(validatePackManifest(cityPack)).toBe(true);
    expect(() => JSON.parse(readFileSync(join('shared', 'packs', 'pack.schema.json'), 'utf8'))).not.toThrow();
  });

  it('rejects duplicate building IDs and duplicate room IDs at runtime', () => {
    const duplicateBuilding = structuredClone(cityPack);
    duplicateBuilding.buildings.push(structuredClone(duplicateBuilding.buildings[0]));
    expect(validatePackManifest(duplicateBuilding)).toBe(false);

    const duplicateRoom = structuredClone(cityPack);
    duplicateRoom.buildings[0].rooms.push('kitchen');
    expect(validatePackManifest(duplicateRoom)).toBe(false);
  });

  it('validates known rooms independently of enablement but filters disabled presentation', () => {
    const disabled = { ...structuredClone(cityPack), enabled: false };
    expect(isKnownRoom('apartment', 'bedroom_main', [disabled])).toBe(true);
    expect(isKnownRoom('post', 'mailroom', [disabled])).toBe(true);
    expect(isKnownRoom('post', 'counter', [disabled])).toBe(false);
    expect(isKnownRoom('coast-house', 'living', [disabled])).toBe(false);
    expect(enabledPackBuildings([disabled])).toEqual([]);
    expect(enabledPackBuildings([cityPack]).map(({ id }) => id)).toEqual(Object.keys(expectedRooms));
  });

  it('validates disabled stub manifests and keeps them out of the city map', () => {
    const coast = { ...structuredClone(cityPack), packId: 'coast', buildings: [{ id: 'coast', rooms: ['shore'] }], fixtures: [] };
    expect(validatePackManifest(coast)).toBe(true);
    expect(enabledPackBuildings([cityPack, { ...coast, enabled: false }]).map(({ id }) => id)).not.toContain('coast');
    expect(isKnownRoom('coast', 'shore', [cityPack])).toBe(false);
  });
});

describe('composite decor identity', () => {
  it('round-trips building and room identity without room-only collisions', () => {
    expect(decorKey('apartment', 'bedroom_main')).toBe('apartment:bedroom_main');
    expect(parseDecorKey('apartment:bedroom_main')).toEqual({ building: 'apartment', roomId: 'bedroom_main' });
    expect(parseDecorKey('bedroom_main')).toBeUndefined();
    expect(parseDecorKey('unknown:bedroom_main')).toBeUndefined();
  });

  it('writes and reads edited furniture under the composite key', () => {
    const world = editRoom(createInitialWorld(), 'bedroom_main', {
      kind: 'add', id: 'my-bed', catalogId: 'rose-bed', x: 180, y: 328,
    });
    expect(world.decor['apartment:bedroom_main'].furniture['my-bed']).toMatchObject({ catalogId: 'rose-bed' });
    expect(world.decor.bedroom_main).toBeUndefined();
    expect(world.decor.bedroom).toBeUndefined();
  });
});
