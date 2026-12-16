import { avatarCatalog, SALON_WASH_ID, salonClothes, salonDyes, salonStations } from '../content/avatarCatalog';
import { apartmentActivities, marketActivities, shelfStock } from '../content/activities';
import { floorHeight, placeCharacter } from '../characters/characters';
import { ROOM_WIDTH } from '../game/camera';
import { resolveDrop } from '../game/drop';
import { drinks, foods } from '../content/recipes';
import { availableId, prepareRecipe } from './recipes';
import { FRIDGE_ID } from './initial';
import { applyDiscovery, isDiscoveryProp } from './secrets';
import type { Character, EquipmentSlot, Placement, WearSlot, WorldItem, WorldState } from './types';

function updateProp(world: WorldState, id: string, prop: WorldState['props'][string]): WorldState {
  return { ...world, props: { ...world.props, [id]: prop } };
}

function restockShelves(world: WorldState): WorldState {
  const items = { ...world.items };
  let changed = false;
  for (const stock of shelfStock) {
    const { placement } = stock;
    if (placement.kind !== 'surface') continue;
    const present = Object.values(items).some(({ id, kind, placement: location }) =>
      kind === stock.kind && (id === stock.id || id.startsWith(stock.id + '-stock-')) && location.kind === 'surface'
      && location.building === placement.building && location.roomId === placement.roomId
      && location.surfaceId === placement.surfaceId && Math.abs(location.x - placement.x) < 12);
    if (present) continue;
    const id = availableId(items, stock.id + '-stock-1');
    items[id] = { ...stock, id };
    changed = true;
  }
  return changed ? { ...world, items } : world;
}

function moveBelt(world: WorldState): WorldState {
  const items = { ...world.items };
  for (const item of Object.values(items)) {
    const { placement } = item;
    if (placement.kind === 'surface' && placement.building === 'market' && placement.roomId === 'shop'
      && placement.surfaceId === 'checkout' && item.kind !== 'play-money') {
      items[item.id] = { ...item, placement: { ...placement, x: placement.x < 83 ? Math.min(98, placement.x + 34) : 15 } };
    }
  }
  return { ...world, items };
}

export function completeTimedProps(world: WorldState, now = Date.now()): WorldState {
  let next = world;
  for (const [id, { until, ...prop }] of Object.entries(world.props)) {
    if (until !== undefined && now >= until) {
      next = updateProp(next, id, { ...prop, mode: prop.kind === 'microwave' ? 2 : 0 });
    }
  }
  return next;
}

export function activateProp(world: WorldState, propId: string, now = Date.now()): WorldState {
  const prop = Object.hasOwn(world.props, propId) ? world.props[propId] : undefined;
  if (!prop) return world;
  if (isDiscoveryProp(propId)) return applyDiscovery(world, { kind: 'prop-tapped', propId, now });

  if (prop.kind === 'care-bell') return updateProp(world, propId, { ...prop, mode: prop.mode === 1 ? 0 : 1 });
  if (prop.kind === 'vet-bowl') return prop.mode === 1 ? updateProp(world, propId, { ...prop, mode: 0 }) : world;

  // Stub toys (slice-approved, no meters/no fail): tap-to-toggle only.
  if (prop.kind === 'beach-ball') return updateProp(world, propId, { ...prop, mode: prop.mode === 1 ? 0 : 1 });
  if (prop.kind === 'farm-plot') return updateProp(world, propId, { ...prop, mode: ((prop.mode ?? 0) + 1) % 3 });
  if (prop.kind === 'school-board') return updateProp(world, propId, { ...prop, mode: ((prop.mode ?? 0) + 1) % 4 });
  if (prop.kind === 'foam-mixer') {
    const next = prepareRecipe(world, propId);
    return next === world ? world : updateProp(next, propId, { ...next.props[propId], mode: 1 });
  }
  if (prop.kind === 'elevator') return updateProp(world, propId, { ...prop, mode: prop.mode === 1 ? 0 : 1 });
  if (prop.kind === 'microwave' || prop.kind === 'flush') {
    if (prop.until !== undefined && now < prop.until) return world;
    return updateProp(world, propId, { kind: prop.kind, mode: 1, until: now + (prop.kind === 'microwave' ? 3_000 : 1_200) });
  }
  if (prop.kind === 'oven' && prop.open) {
    const next = prepareRecipe(world, propId);
    // A successful bake leaves the door open so the tray is reachable.
    if (next !== world) return next;
  }
  if (prop.kind === 'oven' && !prop.open) {
    const next = updateProp(world, propId, { ...prop, open: true });
    return prepareRecipe(next, propId);
  }
  if (prop.kind === 'oven' && prop.open) {
    return updateProp(world, propId, { ...prop, open: false });
  }
  if (prop.open !== undefined) {
    return updateProp(world, propId, { ...prop, open: !prop.open });
  }
  if (prop.kind === 'restock') return restockShelves(world);
  if (prop.kind === 'register') return updateProp(moveBelt(world), propId, { ...prop, mode: ((prop.mode ?? 0) + 1) % 2 });
  if (prop.kind === 'scanner') {
    const product = Object.values(world.items).find(({ kind, placement }) =>
      kind !== 'play-money' && placement.kind === 'surface' && placement.building === 'market'
      && placement.roomId === 'shop' && placement.surfaceId === 'checkout' && placement.x >= 60);
    return product ? updateProp(world, propId, { ...prop, mode: 1, until: now + 700 }) : world;
  }
  if (prop.kind === 'screen' || ['light', 'lamp', 'speaker', 'water', 'day-night', 'picture', 'plant', 'color-button'].includes(prop.kind)) {
    return updateProp(world, propId, { ...prop, mode: ((prop.mode ?? 0) + 1) % (prop.kind === 'screen' ? 4 : 2) });
  }
  return prepareRecipe(world, propId);
}

function slicePositions(x: number, width: number, origin = 0): [number, number] {
  const inset = Math.min(18, width / 4);
  const left = origin + inset;
  const right = origin + width - inset;
  const gap = Math.min(28, right - left);
  const first = Math.min(right, Math.max(left, x));
  return [first, first + gap <= right ? first + gap : Math.max(left, first - gap)];
}

export function slicePizza(world: WorldState, itemId: string, supportWidth?: number): WorldState {
  const item = world.items[itemId];
  if (item?.kind !== 'pizza' || item.placement.kind === 'removed' || item.placement.kind === 'worn') return world;
  const placement = item.placement;
  const items = { ...world.items, [itemId]: { ...item, kind: 'pizza-slice' } };
  const id = availableId(items, itemId + '-slice');
  if (placement.kind === 'hand') {
    const avatar = world.characters[placement.characterId];
    if (avatar?.placement.kind !== 'room') return world;
    const { building, roomId, x, y } = avatar.placement;
    items[id] = { id, kind: 'pizza-slice', placement: {
      kind: 'surface', building, roomId, surfaceId: 'floor', x: slicePositions(x, ROOM_WIDTH)[1],
      y: Math.max(16, y - floorHeight(building, roomId)),
    } };
    return applyDiscovery({ ...world, items }, { kind: 'character-changed', characterId: avatar.id });
  }
  const fixed = placement.kind === 'container';
  const portable = fixed && Object.hasOwn(world.items, placement.containerId);
  const marketFridge = marketActivities.find(({ kind }) => kind === 'fridge');
  const width = supportWidth ?? (portable ? 56 : fixed
    ? [...apartmentActivities, ...marketActivities].find(({ id }) => id === placement.containerId)?.tray?.width ?? 58
    : ROOM_WIDTH);
  const [first, second] = slicePositions(placement.x, width, portable ? -28 : 0);
  items[itemId].placement = { ...placement, x: first };
  items[id] = { id, kind: 'pizza-slice', placement: { kind: 'removed' } };
  const split = { ...world, items };
  const placed = resolveDrop(split, id, { ...placement, x: second });
  if (placed !== split) return placed;
  if (!fixed) return world;
  const apartmentFridge = placement.containerId === FRIDGE_ID;
  if (!apartmentFridge && placement.containerId !== marketFridge?.id) return world;
  return resolveDrop(split, id, {
    kind: 'surface', building: apartmentFridge ? 'apartment' : 'market',
    roomId: apartmentFridge ? 'kitchen' : 'shop', surfaceId: 'floor',
    x: apartmentFridge ? 311 : 32, y: 28,
  });
}

export function blowDry(world: WorldState, characterId: string): WorldState {
  const character = world.characters[characterId];
  if (!character) return world;
  const appearance = { ...character.appearance };
  if (appearance.combed) delete appearance.combed;
  else appearance.combed = 'true';
  return updateAppearance(world, character, appearance);
}

const wearSlots: Readonly<Record<string, WearSlot>> = {
  backpack: 'torso', cap: 'head', beret: 'head', glasses: 'face', jacket: 'torso', shoes: 'feet',
  crown: 'head', 'chef-hat': 'head', 'dino-costume': 'torso', 'superhero-cape': 'torso',
  'gala-dress': 'torso', clothes: 'torso', 'clean-clothes': 'torso',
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

  let cleared = world;
  if (previous) {
    const { building, roomId, x, y } = character.placement;
    const offset = slot === 'left' ? -43 : 43;
    const floor: Placement = {
      kind: 'surface', building, roomId, surfaceId: 'floor',
      x: Math.min(339, Math.max(21, x + offset)),
      y: Math.max(15, y + 13 - floorHeight(building, roomId)),
    };
    cleared = resolveDrop(world, previous.id, floor);
  }
  const equipped = resolveDrop(cleared, itemId, target);
  return equipped === cleared ? world : applyDiscovery(equipped, { kind: 'character-changed', characterId });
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
      if (appearance.shine === 'on') return world;
      appearance.shine = 'on';
      return applyDiscovery(updateAppearance(world, avatar, appearance), { kind: 'character-changed', characterId });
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
