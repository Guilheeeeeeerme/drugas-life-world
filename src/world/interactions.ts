import { floorHeight } from '../characters/characters';
import { resolveDrop } from '../game/drop';
import { drinks, foods } from '../content/recipes';
import type { EquipmentSlot, Placement, WearSlot, WorldItem, WorldState } from './types';

const wearSlots: Readonly<Record<string, WearSlot>> = {
  backpack: 'torso', cap: 'head', beret: 'head', glasses: 'face', jacket: 'torso', shoes: 'feet',
};

export function wearSlotFor(kind: string): WearSlot | undefined {
  return Object.hasOwn(wearSlots, kind) ? wearSlots[kind] : undefined;
}

export function equipment(world: WorldState, characterId: string): Partial<Record<EquipmentSlot, WorldItem>> {
  const slots: Partial<Record<EquipmentSlot, WorldItem>> = {};
  for (const item of Object.values(world.items)) {
    const { placement } = item;
    if ((placement.kind === 'worn' || placement.kind === 'hand') && placement.characterId === characterId) {
      slots[placement.slot] = item;
    }
  }
  return slots;
}

export function equipItem(world: WorldState, characterId: string, itemId: string, slot: EquipmentSlot): WorldState {
  const character = world.characters[characterId];
  const item = world.items[itemId];
  if (character?.placement.kind !== 'room' || !item || item.placement.kind === 'removed') return world;

  const hand = slot === 'left' || slot === 'right';
  if (!hand && wearSlotFor(item.kind) !== slot) return world;
  const target = hand ? { kind: 'hand', characterId, slot } as const : { kind: 'worn', characterId, slot } as const;
  const previous = equipment(world, characterId)[slot];
  if (previous?.id === itemId) return world;
  if (!previous) return resolveDrop(world, itemId, target);

  const { building, roomId, x, y } = character.placement;
  const offset = slot === 'left' ? -43 : 43;
  const floor: Placement = {
    kind: 'surface', building, roomId, surfaceId: 'floor',
    x: Math.min(339, Math.max(21, x + offset)),
    y: Math.max(15, y + 13 - floorHeight(building, roomId)),
  };
  const cleared = resolveDrop(world, previous.id, floor);
  return resolveDrop(cleared, itemId, target);
}

export function giveItem(world: WorldState, characterId: string, itemId: string): WorldState {
  const { left, right } = equipment(world, characterId);
  const slot = left?.id === itemId ? 'left' : right?.id === itemId || left ? 'right' : 'left';
  return equipItem(world, characterId, itemId, slot);
}

export function consumeItem(world: WorldState, characterId: string, itemId: string): WorldState {
  const character = world.characters[characterId];
  const item = world.items[itemId];
  if (character?.placement.kind !== 'room' || !item || item.placement.kind === 'removed') return world;

  let replacement: WorldItem;
  if (drinks.has(item.kind)) replacement = { ...item, kind: 'mug' };
  else if (item.kind === 'banana') replacement = { ...item, kind: 'banana-peel' };
  else if (foods.has(item.kind)) replacement = { ...item, placement: { kind: 'removed' } };
  else return world;
  return { ...world, items: { ...world.items, [itemId]: replacement } };
}
