import { floorHeight, relocateFurnitureOccupants } from '../characters/characters';
import { ELEVATOR_ID } from '../content/activities';
import { decorShapes, findDecor } from '../content/decorCatalog';
import { homeBands, ROOM_HEIGHT, ROOM_WIDTH } from '../game/camera';
import { decorKey } from '../world/packs';
import type { Furniture, RoomDecor, WorldState } from '../world/types';

const roomChrome: Record<string, { name: string; icon: string }> = {
  living: { name: 'Sala', icon: '🛋️' },
  kitchen: { name: 'Cozinha', icon: '🍳' },
  garden: { name: 'Jardim', icon: '🌱' },
  bedroom_main: { name: 'Quarto', icon: '🛏️' },
  bedroom_kids: { name: 'Quarto infantil', icon: '🎮' },
  bathroom: { name: 'Banheiro', icon: '🛁' },
};

export const apartmentRooms = homeBands.flatMap((band) => band.rooms.map((room) => ({
  ...room,
  ...roomChrome[room.id],
})));

export function activeApartmentBand(world: WorldState): number {
  return world.props[ELEVATOR_ID]?.mode === 1 ? 1 : 0;
}

export function activeApartmentRooms(world: WorldState): typeof apartmentRooms {
  const active = homeBands[activeApartmentBand(world)].rooms.map(({ id }) => id);
  return apartmentRooms.filter(({ id }) => active.includes(id));
}

export type RoomEdit =
  | { kind: 'add'; id: string; catalogId: string; x?: number; y?: number }
  | { kind: 'move'; id: string; x: number; y: number }
  | { kind: 'mirror' | 'remove'; id: string }
  | { kind: 'wall' | 'floor'; catalogId: string };

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

function updateRoom(world: WorldState, roomId: string, room: RoomDecor): WorldState {
  return { ...world, decor: { ...world.decor, [decorKey('apartment', roomId)]: room } };
}

function placeFurniture(furniture: Furniture, x: number, y: number): Furniture | undefined {
  const entry = findDecor(furniture.catalogId);
  if (!entry || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const [width, height] = decorShapes[entry.shape];
  return {
    ...furniture, x: clamp(x, width / 2 + 4, ROOM_WIDTH - width / 2 - 4),
    y: clamp(y, entry.shape === 'poster' ? height + 22 : Math.max(height + 22, 172), ROOM_HEIGHT - 8),
  };
}

export function editRoom(world: WorldState, roomId: string, edit: RoomEdit): WorldState {
  if (!apartmentRooms.some((room) => room.id === roomId)) return world;
  const room: RoomDecor = world.decor[decorKey('apartment', roomId)] ?? { furniture: {} };
  if (edit.kind === 'wall' || edit.kind === 'floor') {
    if (findDecor(edit.catalogId)?.shape !== edit.kind) return world;
    const key = edit.kind === 'wall' ? 'wallId' : 'floorId';
    return room[key] === edit.catalogId ? world : updateRoom(world, roomId, { ...room, [key]: edit.catalogId });
  }
  if (!('id' in edit)) return world;
  const { id } = edit;
  const existing = Object.hasOwn(room.furniture, id) ? room.furniture[id] : undefined;
  const furniture = { ...room.furniture };
  if (edit.kind === 'add') {
    const entry = findDecor(edit.catalogId);
    if (!entry || !decorShapes[entry.shape][0] || !/^[a-z0-9-]+$/i.test(id)
      || Object.hasOwn(world.props, id) || Object.hasOwn(world.items, id)
      || Object.values(world.decor).some((other) => Object.hasOwn(other.furniture, id))) return world;
    const count = Object.values(furniture).length;
    const added = placeFurniture({ catalogId: entry.id, x: 0, y: 0, mirrored: false },
      edit.x ?? 180 + (count % 3 - 1) * 74, edit.y ?? (entry.shape === 'poster' ? 162 : 410 + Math.floor(count / 3) % 3 * 34));
    if (!added) return world;
    furniture[id] = added;
    const next = updateRoom(world, roomId, { ...room, furniture });
    if (entry.shape !== 'cupboard' && entry.shape !== 'shelf' &&
      entry.shape !== 'screen' && entry.shape !== 'lamp' && entry.shape !== 'speaker') return next;
    const prop = entry.shape === 'cupboard' ? { kind: 'cabinet', open: false }
      : entry.shape === 'shelf' ? { kind: 'shelf' } : { kind: entry.shape, mode: 0 };
    return { ...next, props: { ...next.props, [id]: prop } };
  }
  if (!existing) return world;
  if (edit.kind === 'remove') {
    delete furniture[id];
    const props = { ...world.props };
    delete props[id];
    const items = { ...world.items };
    const contents = Object.values(items).filter(({ placement }) =>
      (placement.kind === 'container' && placement.containerId === id)
      || (placement.kind === 'surface' && placement.building === 'apartment' && placement.roomId === roomId && placement.surfaceId === id));
    for (const [index, item] of contents.entries()) {
      items[item.id] = { ...item, placement: {
        kind: 'surface', building: 'apartment', roomId, surfaceId: 'floor',
        x: clamp(existing.x + (index % 5 - Math.min(contents.length - 1, 4) / 2) * 34, 20, 340),
        y: clamp(existing.y - floorHeight('apartment', roomId), 25, 130) + Math.floor(index / 5) % 3 * 21,
      } };
    }
    const characters = relocateFurnitureOccupants(world, roomId, id, existing);
    return updateRoom({ ...world, items, props, characters }, roomId, { ...room, furniture });
  }
  const changed = edit.kind === 'move' ? placeFurniture(existing, edit.x, edit.y) : { ...existing, mirrored: !existing.mirrored };
  if (!changed || (changed.x === existing.x && changed.y === existing.y && changed.mirrored === existing.mirrored)) return world;
  furniture[id] = changed;
  const characters = edit.kind === 'move' ? relocateFurnitureOccupants(world, roomId, id, existing, changed) : world.characters;
  return updateRoom({ ...world, characters }, roomId, { ...room, furniture });
}
