import { avatarCatalog, SALON_WASH_ID, salonClothes, salonDyes, salonStations } from '../content/avatarCatalog';
import { floorHeight, placeCharacter } from '../characters/characters';
import { resolveDrop } from '../game/drop';
import { drinks, foods } from '../content/recipes';
import type { Character, EquipmentSlot, Placement, WearSlot, WorldItem, WorldState } from './types';

const wearSlots: Readonly<Record<string, WearSlot>> = {
  backpack: 'torso', cap: 'head', beret: 'head', glasses: 'face', jacket: 'torso', shoes: 'feet',
  crown: 'head', 'dino-costume': 'torso',
};

export function wearSlotFor(kind: string): WearSlot | undefined {
  return Object.hasOwn(wearSlots, kind) ? wearSlots[kind] : salonClothes.find(({ id }) => id === kind)?.slot;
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

function updateAppearance(world: WorldState, avatar: Character, appearance: Character['appearance']): WorldState {
  return { ...world, characters: { ...world.characters, [avatar.id]: { ...avatar, appearance } } };
}

export function setHairDye(world: WorldState, id: string, dyeId: string | null): WorldState {
  const avatar = Object.hasOwn(world.characters, id) ? world.characters[id] : undefined;
  if (!avatar) return world;
  const dye = salonDyes.find((entry) => entry.id === dyeId);
  if (dyeId !== null && !dye) return world;
  if (avatar.appearance.dye === dye?.value) return world;
  const appearance = { ...avatar.appearance };
  if (dye) appearance.dye = dye.value;
  else delete appearance.dye;
  return updateAppearance(world, avatar, appearance);
}

export function applySalonItem(world: WorldState, characterId: string, itemId: string): WorldState | undefined {
  const avatar = world.characters[characterId];
  const item = world.items[itemId];
  if (avatar?.placement.kind !== 'room' || avatar.placement.building !== 'salon' || !item || item.placement.kind === 'removed') return;
  const { kind } = item;
  if (kind.startsWith('dye-')) return setHairDye(world, characterId, kind.slice(4));

  const appearance = { ...avatar.appearance };
  switch (kind) {
    case 'scissors': {
      const cuts = avatarCatalog.cut.map(({ id }) => id);
      const current = cuts.indexOf(appearance.style ?? appearance.cut);
      appearance.style = cuts[(current + 1) % cuts.length];
      delete appearance.combed;
      break;
    }
    case 'comb':
      appearance.combed = 'on';
      break;
    case 'shine':
      appearance.shine = 'on';
      break;
    case 'facial':
      appearance.facial = 'on';
      break;
    default:
      return;
  }
  return updateAppearance(world, avatar, appearance);
}

export function useSalonStation(world: WorldState, id: string): WorldState {
  const station = salonStations.find((entry) => entry.id === id);
  if (!station || !world.props[id]) return world;
  const customers = Object.values(world.characters).flatMap((avatar) => {
    const { placement } = avatar;
    if (placement.kind !== 'room' || placement.building !== 'salon' || placement.roomId !== station.roomId) return [];
    return [{ avatar, distance: Math.hypot(placement.x - station.x, placement.y - station.y) }];
  }).sort((first, second) => first.distance - second.distance);
  const seated = customers.find(({ avatar, distance }) => avatar.pose === station.pose && distance === 0);
  const customer = seated ?? customers.find(({ avatar }) => avatar.pose === 'standing');
  if (!customer) return world;
  const placed = seated ? world : placeCharacter(world, customer.avatar.id, {
    kind: 'room', building: 'salon', roomId: station.roomId, x: station.x, y: station.y,
  });
  if (id !== SALON_WASH_ID) return placed;

  const washed = setHairDye(placed, customer.avatar.id, null);
  const avatar = washed.characters[customer.avatar.id];
  if (!avatar.appearance.shine && !avatar.appearance.facial) return washed;
  const appearance = { ...avatar.appearance };
  delete appearance.shine;
  delete appearance.facial;
  return updateAppearance(washed, avatar, appearance);
}
