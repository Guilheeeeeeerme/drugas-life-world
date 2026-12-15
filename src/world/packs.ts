import cityJson from '../../shared/packs/city.json' with { type: 'json' };
import { buildingIds, type BuildingId } from './types';

export interface PackBuilding {
  id: string;
  rooms: string[];
  navigation?: { kind: 'floor-bands'; elevatorPropId: string };
}

export interface PackManifest {
  packId: string;
  schemaVersion: 1;
  enabled: boolean;
  buildings: PackBuilding[];
  fixtures: string[];
}

export const cityPack = cityJson as PackManifest;
export const packManifests: readonly PackManifest[] = [cityPack];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value);
}

export function validatePackManifest(value: unknown): value is PackManifest {
  if (!isRecord(value) || !isId(value.packId) || value.schemaVersion !== 1 || typeof value.enabled !== 'boolean'
    || !Array.isArray(value.buildings) || value.buildings.length === 0 || !Array.isArray(value.fixtures)) return false;
  const buildingIds = new Set<string>();
  for (const building of value.buildings) {
    if (!isRecord(building) || !isId(building.id) || buildingIds.has(building.id)
      || !Array.isArray(building.rooms) || building.rooms.length === 0) return false;
    buildingIds.add(building.id);
    const rooms = new Set<string>();
    for (const room of building.rooms) {
      if (typeof room !== 'string' || !/^[a-z][a-z0-9_]*$/.test(room) || rooms.has(room)) return false;
      rooms.add(room);
    }
    if (building.navigation !== undefined && (!isRecord(building.navigation)
      || building.navigation.kind !== 'floor-bands' || !isId(building.navigation.elevatorPropId))) return false;
  }
  const fixtures = new Set<string>();
  for (const fixture of value.fixtures) {
    if (!isId(fixture) || fixtures.has(fixture)) return false;
    fixtures.add(fixture);
  }
  return true;
}

export function enabledPackBuildings(packs: readonly PackManifest[] = packManifests): PackBuilding[] {
  return packs.filter(({ enabled }) => enabled).flatMap(({ buildings }) => buildings);
}

export function isKnownRoom(buildingId: string, roomId: string, packs: readonly PackManifest[] = packManifests): boolean {
  return packs.some((pack) => pack.buildings.some((building) => building.id === buildingId && building.rooms.includes(roomId)));
}

export function decorKey(building: BuildingId, roomId: string): string {
  return `${building}:${roomId}`;
}

export function parseDecorKey(key: string, packs: readonly PackManifest[] = packManifests): { building: BuildingId; roomId: string } | undefined {
  const parts = key.split(':');
  if (parts.length !== 2 || !(buildingIds as readonly string[]).includes(parts[0]) || !isKnownRoom(parts[0], parts[1], packs)) return;
  return { building: parts[0] as BuildingId, roomId: parts[1] };
}
