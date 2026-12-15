import { createInitialWorld } from './initial';
import { decorKey, isKnownRoom, packManifests, parseDecorKey, type PackManifest } from './packs';
import { buildingIds, expressions, screens, type WorldState } from './types';

export const WORLD_SAVE_KEY = 'drugas-life-world:save';
export const WORLD_BACKUP_KEY = 'drugas-life-world:backup';
export const WORLD_QUARANTINE_KEY = 'drugas-life-world:quarantine';
export const SCHEMA_VERSION = 2;
export const SAVE_WARNING_BYTES = 512 * 1024;
export const SAVE_HARD_LIMIT_BYTES = 1024 * 1024;

export type PersistenceOutcome = 'ok' | 'recovered_backup' | 'migrated' | 'schema_reject' | 'validation_fail' | 'write_failed' | 'reset_initial';
export interface LoadWorldResult { world: WorldState; outcome: PersistenceOutcome }

type Fields = Record<string, unknown>;
type RejectOutcome = Extract<PersistenceOutcome, 'schema_reject' | 'validation_fail'>;
type DecodeResult = { accepted: true; world: WorldState; migrated: boolean } | { accepted: false; outcome: RejectOutcome };

function isRecord(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isOneOf(value: unknown, options: readonly string[]): boolean {
  return isString(value) && options.includes(value);
}

function isDictionary(value: unknown, check: (entry: unknown, id: string) => boolean): boolean {
  return isRecord(value) && Object.entries(value).every(([id, entry]) => check(entry, id));
}

function hasCoordinates(value: Fields): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.y);
}

function hasRoom(value: Fields, packs: readonly PackManifest[]): boolean {
  return isString(value.building) && (buildingIds as readonly string[]).includes(value.building) && isString(value.roomId)
    && isKnownRoom(value.building, value.roomId, packs) && hasCoordinates(value);
}

function isPlacement(value: unknown, packs: readonly PackManifest[]): boolean {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'surface': return hasRoom(value, packs) && isString(value.surfaceId);
    case 'container': return isString(value.containerId) && hasCoordinates(value);
    case 'hand': return isString(value.characterId) && isOneOf(value.slot, ['left', 'right']);
    case 'worn': return isString(value.characterId) && isOneOf(value.slot, ['head', 'face', 'torso', 'feet']);
    case 'removed': return true;
    default: return false;
  }
}

function isCharacter(value: unknown, id: string, packs: readonly PackManifest[]): boolean {
  if (!isRecord(value) || !isRecord(value.placement)) return false;
  const location = value.placement;
  return value.id === id && isString(value.name) && isBoolean(value.custom)
    && isDictionary(value.appearance, isString) && isOneOf(value.expression, expressions)
    && (value.pose === undefined || isString(value.pose))
    && (value.furnitureId == null || isString(value.furnitureId))
    && (location.kind === 'drawer' || (location.kind === 'room' && hasRoom(location, packs)));
}

function isItem(value: unknown, id: string, packs: readonly PackManifest[]): boolean {
  return isRecord(value) && value.id === id && isString(value.kind) && isPlacement(value.placement, packs);
}

function isProp(value: unknown): boolean {
  return isRecord(value) && isString(value.kind) && (value.open === undefined || isBoolean(value.open))
    && (value.mode === undefined || Number.isSafeInteger(value.mode))
    && (value.until === undefined || Number.isFinite(value.until));
}

function isFurniture(value: unknown): boolean {
  return isRecord(value) && isString(value.catalogId) && hasCoordinates(value) && isBoolean(value.mirrored);
}

function isDecor(value: unknown, key: string, packs: readonly PackManifest[]): boolean {
  return parseDecorKey(key, packs) !== undefined && isRecord(value)
    && (value.wallId === undefined || isString(value.wallId))
    && (value.floorId === undefined || isString(value.floorId))
    && isDictionary(value.furniture, isFurniture);
}

function isGiftPackage(value: unknown): boolean {
  return isRecord(value) && isString(value.giftId)
    && typeof value.tapsRemaining === 'number' && Number.isInteger(value.tapsRemaining) && value.tapsRemaining >= 0;
}

function isGiftState(value: unknown): boolean {
  return isRecord(value)
    && Array.isArray(value.claimedGiftIds) && value.claimedGiftIds.every(isString)
    && (value.lastClaimDay === undefined || (isString(value.lastClaimDay) && /^\d{4}-\d{2}-\d{2}$/.test(value.lastClaimDay)))
    && Number.isSafeInteger(value.dayOffset) && (value.dayOffset as number) >= 0
    && isDictionary(value.packages, isGiftPackage);
}

function isWorldState(value: unknown, packs: readonly PackManifest[]): value is WorldState {
  return isRecord(value) && isOneOf(value.screen, screens) && isBoolean(value.soundEnabled)
    && isDictionary(value.characters, (entry, id) => isCharacter(entry, id, packs))
    && isDictionary(value.items, (entry, id) => isItem(entry, id, packs))
    && isDictionary(value.props, isProp)
    && isDictionary(value.decor, (entry, key) => isDecor(entry, key, packs))
    && isDictionary(value.secrets, isBoolean) && isGiftState(value.gifts);
}

function hasValidItemReferences({ characters, items }: WorldState): boolean {
  const checkedAncestry = new Set<string>();
  for (const item of Object.values(items)) {
    const { placement } = item;
    if ((placement.kind === 'hand' || placement.kind === 'worn') && !Object.hasOwn(characters, placement.characterId)) {
      return false;
    }
    if (placement.kind !== 'container' || checkedAncestry.has(item.id)) continue;

    const ancestors = new Set<string>();
    let id = item.id;
    // A container outside the item collection can be a fixed prop.
    while (Object.hasOwn(items, id) && !checkedAncestry.has(id)) {
      if (ancestors.has(id)) return false;
      ancestors.add(id);
      const parent = items[id].placement;
      if (parent.kind !== 'container') break;
      id = parent.containerId;
    }
    for (const ancestor of ancestors) checkedAncestry.add(ancestor);
  }
  return true;
}

export function validateWorldState(value: unknown, packs: readonly PackManifest[] = packManifests): value is WorldState {
  return isWorldState(value, packs) && hasValidItemReferences(value);
}

function migrateRoomPlacement(value: unknown): unknown {
  if (!isRecord(value) || value.building !== 'apartment' || value.roomId !== 'bedroom') return value;
  return { ...value, roomId: 'bedroom_main' };
}

function migrateLegacyWorld(value: unknown): unknown {
  if (!isRecord(value)) return value;
  const characters = isRecord(value.characters) ? Object.fromEntries(Object.entries(value.characters).map(([id, character]) => {
    if (!isRecord(character)) return [id, character];
    return [id, { ...character, placement: migrateRoomPlacement(character.placement) }];
  })) : value.characters;
  const items = isRecord(value.items) ? Object.fromEntries(Object.entries(value.items).map(([id, item]) => {
    if (!isRecord(item)) return [id, item];
    return [id, { ...item, placement: migrateRoomPlacement(item.placement) }];
  })) : value.items;
  const decor = isRecord(value.decor) ? Object.fromEntries(Object.entries(value.decor).map(([key, room]) => {
    if (key.includes(':')) return [key, room];
    return [decorKey('apartment', key === 'bedroom' ? 'bedroom_main' : key), room];
  })) : value.decor;
  const gifts = isRecord(value.gifts) ? { ...value.gifts, dayOffset: value.gifts.dayOffset ?? 0 } : value.gifts;
  const props = isRecord(value.props) ? { ...value.props } : value.props;
  if (isRecord(props)) {
    const upper = isRecord(characters) && Object.values(characters).some((character) => {
      if (!isRecord(character) || !isRecord(character.placement)) return false;
      return character.placement.kind === 'room' && character.placement.building === 'apartment'
        && ['bedroom', 'bedroom_main', 'bedroom_kids', 'bathroom'].includes(String(character.placement.roomId));
    });
    props['apartment-elevator'] = { kind: 'elevator', mode: upper ? 1 : 0 };
  }
  return { ...value, characters, items, decor, gifts, props };
}

function byteLength(raw: string): number {
  return new TextEncoder().encode(raw).byteLength;
}

function decode(raw: string | null, packs: readonly PackManifest[]): DecodeResult {
  if (raw === null || byteLength(raw) > SAVE_HARD_LIMIT_BYTES) return { accepted: false, outcome: 'validation_fail' };
  try {
    const envelope: unknown = JSON.parse(raw);
    if (!isRecord(envelope) || !Number.isSafeInteger(envelope.schemaVersion)) return { accepted: false, outcome: 'validation_fail' };
    if (envelope.schemaVersion !== 1 && envelope.schemaVersion !== SCHEMA_VERSION) return { accepted: false, outcome: 'schema_reject' };
    const migrated = envelope.schemaVersion === 1;
    const candidate = migrated ? migrateLegacyWorld(envelope.world) : envelope.world;
    if (!validateWorldState(candidate, packs)) return { accepted: false, outcome: 'validation_fail' };
    return { accepted: true, world: candidate, migrated };
  } catch {
    return { accepted: false, outcome: 'validation_fail' };
  }
}

function serialize(world: WorldState, packs: readonly PackManifest[]): string | undefined {
  const serialized = JSON.stringify({ schemaVersion: SCHEMA_VERSION, world });
  const size = byteLength(serialized);
  if (size > SAVE_WARNING_BYTES) console.warn('[Drugas Life World] Save envelope exceeds 512 KiB.');
  if (size > SAVE_HARD_LIMIT_BYTES || !decode(serialized, packs).accepted) return;
  return serialized;
}

export function saveWorldWithOutcome(storage: Storage, world: WorldState, packs: readonly PackManifest[] = packManifests): PersistenceOutcome {
  const serialized = serialize(world, packs);
  if (!serialized) return 'validation_fail';
  try {
    const current = storage.getItem(WORLD_SAVE_KEY);
    if (current !== null && decode(current, packs).accepted) {
      storage.setItem(WORLD_BACKUP_KEY, current);
    } else if (!decode(storage.getItem(WORLD_BACKUP_KEY), packs).accepted) {
      storage.setItem(WORLD_BACKUP_KEY, serialized);
    }
    storage.setItem(WORLD_SAVE_KEY, serialized);
    return 'ok';
  } catch {
    return 'write_failed';
  }
}

export function saveWorld(storage: Storage, world: WorldState): boolean {
  return saveWorldWithOutcome(storage, world) === 'ok';
}

function quarantine(storage: Storage, raw: string | null): void {
  if (raw === null) return;
  try { storage.setItem(WORLD_QUARANTINE_KEY, raw); } catch { /* Recovery can still continue without a quarantine copy. */ }
}

export function loadWorldWithOutcome(storage: Storage, packs: readonly PackManifest[] = packManifests): LoadWorldResult {
  let primaryRaw: string | null;
  let backupRaw: string | null;
  try {
    primaryRaw = storage.getItem(WORLD_SAVE_KEY);
    backupRaw = storage.getItem(WORLD_BACKUP_KEY);
  } catch {
    return { world: createInitialWorld(), outcome: 'write_failed' };
  }

  const primary = decode(primaryRaw, packs);
  if (primary.accepted) {
    if (!primary.migrated) return { world: primary.world, outcome: 'ok' };
    const outcome = saveWorldWithOutcome(storage, primary.world, packs);
    return { world: primary.world, outcome: outcome === 'write_failed' ? 'write_failed' : 'migrated' };
  }
  quarantine(storage, primaryRaw);

  const backup = decode(backupRaw, packs);
  if (backup.accepted) {
    const outcome = saveWorldWithOutcome(storage, backup.world, packs);
    return { world: backup.world, outcome: outcome === 'write_failed' ? 'write_failed' : 'recovered_backup' };
  }
  if (primaryRaw !== null) return { world: createInitialWorld(), outcome: primary.outcome };
  if (backupRaw !== null) return { world: createInitialWorld(), outcome: backup.outcome };
  return { world: createInitialWorld(), outcome: 'reset_initial' };
}

export function loadWorld(storage: Storage): WorldState {
  return loadWorldWithOutcome(storage).world;
}
