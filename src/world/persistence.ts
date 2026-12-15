import { createInitialWorld } from './initial';
import { buildingIds, expressions, screens, type WorldState } from './types';

export const WORLD_SAVE_KEY = 'drugas-life-world:save';
const BACKUP_KEY = 'drugas-life-world:backup';
const SCHEMA_VERSION = 1;

type Fields = Record<string, unknown>;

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

function hasRoom(value: Fields): boolean {
  return isOneOf(value.building, buildingIds) && isString(value.roomId) && hasCoordinates(value);
}

function isPlacement(value: unknown): boolean {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'surface': return hasRoom(value) && isString(value.surfaceId);
    case 'container': return isString(value.containerId) && hasCoordinates(value);
    case 'hand': return isString(value.characterId) && isOneOf(value.slot, ['left', 'right']);
    case 'worn': return isString(value.characterId) && isOneOf(value.slot, ['head', 'face', 'torso', 'feet']);
    case 'removed': return true;
    default: return false;
  }
}

function isCharacter(value: unknown, id: string): boolean {
  if (!isRecord(value) || !isRecord(value.placement)) return false;
  const location = value.placement;
  return value.id === id && isString(value.name) && isBoolean(value.custom)
    && isDictionary(value.appearance, isString) && isOneOf(value.expression, expressions)
    && (value.pose === undefined || isString(value.pose))
    && (value.furnitureId == null || isString(value.furnitureId))
    && (location.kind === 'drawer' || (location.kind === 'room' && hasRoom(location)));
}

function isItem(value: unknown, id: string): boolean {
  return isRecord(value) && value.id === id && isString(value.kind) && isPlacement(value.placement);
}

function isProp(value: unknown): boolean {
  return isRecord(value) && isString(value.kind) && (value.open === undefined || isBoolean(value.open))
    && (value.mode === undefined || Number.isSafeInteger(value.mode))
    && (value.until === undefined || Number.isFinite(value.until));
}

function isFurniture(value: unknown): boolean {
  return isRecord(value) && isString(value.catalogId) && hasCoordinates(value) && isBoolean(value.mirrored);
}

function isDecor(value: unknown): boolean {
  return isRecord(value)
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
    && isDictionary(value.packages, isGiftPackage);
}

function isWorldState(value: unknown): value is WorldState {
  return isRecord(value) && isOneOf(value.screen, screens) && isBoolean(value.soundEnabled)
    && isDictionary(value.characters, isCharacter) && isDictionary(value.items, isItem)
    && isDictionary(value.props, isProp) && isDictionary(value.decor, isDecor)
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

function decode(raw: string | null): WorldState | undefined {
  if (raw === null) return undefined;
  try {
    const envelope: unknown = JSON.parse(raw);
    if (isRecord(envelope) && envelope.schemaVersion === SCHEMA_VERSION && isWorldState(envelope.world)) {
      return hasValidItemReferences(envelope.world) ? envelope.world : undefined;
    }
  } catch {
    return undefined;
  }
}

function readSave(storage: Storage, key: string): WorldState | undefined {
  try {
    return decode(storage.getItem(key));
  } catch {
    return undefined;
  }
}

export function loadWorld(storage: Storage): WorldState {
  return readSave(storage, WORLD_SAVE_KEY) ?? readSave(storage, BACKUP_KEY) ?? createInitialWorld();
}

export function saveWorld(storage: Storage, world: WorldState): boolean {
  try {
    const serialized = JSON.stringify({ schemaVersion: SCHEMA_VERSION, world });
    if (!decode(serialized)) return false;

    const current = storage.getItem(WORLD_SAVE_KEY);
    if (current !== null && decode(current)) {
      storage.setItem(BACKUP_KEY, current);
    } else if (!readSave(storage, BACKUP_KEY)) {
      storage.setItem(BACKUP_KEY, serialized);
    }

    storage.setItem(WORLD_SAVE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}
