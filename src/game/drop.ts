import type { Placement, WorldState } from '../world/types';

export interface Point { x: number; y: number }
export interface Bounds extends Point { width: number; height: number }
export type DropTarget = Extract<Placement, { kind: 'surface' | 'container' | 'hand' | 'worn' }>;
export type DropZone = (Omit<Extract<DropTarget, { kind: 'surface' }>, 'x' | 'y'>
  | Omit<Extract<DropTarget, { kind: 'container' }>, 'x' | 'y'>) & Bounds;

export function contains(bounds: Bounds, point: Point): boolean {
  return point.x >= bounds.x && point.x <= bounds.x + bounds.width
    && point.y >= bounds.y && point.y <= bounds.y + bounds.height;
}

function acceptsContainer(world: WorldState, itemId: string, containerId: string): boolean {
  const capacity = world.props[containerId]?.kind === 'fridge' ? 8 : undefined;
  if (capacity !== undefined && Object.values(world.items).filter(({ id, placement }) =>
    id !== itemId && placement.kind === 'container' && placement.containerId === containerId).length >= capacity) return false;
  const seen = new Set([itemId]);
  let currentId = containerId;
  while (!seen.has(currentId)) {
    seen.add(currentId);
    const prop = world.props[currentId];
    if (prop) return prop.open !== false;
    const parent = world.items[currentId]?.placement;
    if (!parent || parent.kind === 'removed') return false;
    if (parent.kind !== 'container') return true;
    currentId = parent.containerId;
  }
  return false;
}

export function resolveDrop(world: WorldState, itemId: string, target: DropTarget): WorldState {
  const item = world.items[itemId];
  if (!item) return world;

  if (target.kind === 'container' && !acceptsContainer(world, itemId, target.containerId)) return world;
  if (target.kind === 'hand' || target.kind === 'worn') {
    if (!world.characters[target.characterId]) return world;
    if (Object.values(world.items).some(({ id, placement }) => id !== itemId
      && placement.kind === target.kind && placement.characterId === target.characterId && placement.slot === target.slot)) return world;
  } else if (!Number.isFinite(target.x) || !Number.isFinite(target.y)) {
    return world;
  }
  return { ...world, items: { ...world.items, [itemId]: { ...item, placement: target } } };
}

export function targetBelowPointer(world: WorldState, itemId: string, zones: readonly DropZone[], point: Point): DropTarget | undefined {
  let nearest: DropTarget | undefined;
  let distance = Infinity;
  for (const zone of zones) {
    const { x, y, width, height } = zone;
    if (point.x < x || point.x > x + width) continue;
    if (point.y > y + height) continue;
    const dy = Math.max(0, y - point.y);
    if (dy > distance) continue;
    const local = { x: point.x - x, y: Math.max(0, point.y - y) };
    if (zone.kind === 'container') {
      if (dy !== 0 || !acceptsContainer(world, itemId, zone.containerId)) continue;
      nearest = { kind: 'container', containerId: zone.containerId, ...local };
    } else {
      nearest = { kind: 'surface', building: zone.building, roomId: zone.roomId, surfaceId: zone.surfaceId, ...local };
    }
    distance = dy;
  }
  return nearest;
}
