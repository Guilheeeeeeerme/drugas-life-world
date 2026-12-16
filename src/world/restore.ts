import { reconcileGiftItems } from './gifts';
import { createInitialWorld } from './initial';
import { DISCOVERIES, MARKET_COMPARTMENT_ID, SAFE_ID } from './secrets';
import type { Character, Placement, WorldItem, WorldState } from './types';

function samePlacement(first: Placement, second: Placement): boolean {
  if (first.kind !== second.kind) return false;
  switch (first.kind) {
    case 'surface':
      return second.kind === 'surface' && first.building === second.building && first.roomId === second.roomId
        && first.surfaceId === second.surfaceId && first.x === second.x && first.y === second.y;
    case 'container':
      return second.kind === 'container' && first.containerId === second.containerId && first.x === second.x && first.y === second.y;
    case 'hand':
    case 'worn':
      return second.kind === first.kind && first.characterId === second.characterId && first.slot === second.slot;
    case 'removed': return true;
  }
}

function cloneItem(item: WorldItem): WorldItem {
  return { ...item, placement: { ...item.placement } };
}

function cloneCharacter(character: Character): Character {
  return {
    ...character,
    appearance: { ...character.appearance },
    placement: { ...character.placement },
  };
}

export function factoryWipeWorld(world: WorldState): WorldState {
  return { ...createInitialWorld(), soundEnabled: world.soundEnabled };
}

export function restoreWorld(world: WorldState): WorldState {
  const initial = createInitialWorld();
  const items = { ...initial.items };
  for (const [id, item] of Object.entries(world.items)) {
    const native = initial.items[id];
    const movedSurfaceOrContainer = (item.placement.kind === 'surface' || item.placement.kind === 'container')
      && (!native || !samePlacement(native.placement, item.placement));
    if (!native || item.placement.kind === 'hand' || item.placement.kind === 'worn' || movedSurfaceOrContainer) {
      items[id] = cloneItem(item);
    }
  }

  const props = { ...initial.props };
  // Kept discoveries own their reward container: safe/compartment stay open so
  // claimed rewards remain reachable; native-only props reset per the matrix.
  for (const [id, prop] of Object.entries(world.props)) {
    const isDiscoveryContainer = id === SAFE_ID && world.secrets[DISCOVERIES.safe]
      || id === MARKET_COMPARTMENT_ID && world.secrets[DISCOVERIES.market];
    if (isDiscoveryContainer) props[id] = { ...prop };
    else if (!Object.hasOwn(initial.props, id)) props[id] = { ...prop };
  }

  const characters = { ...initial.characters };
  for (const [id, character] of Object.entries(world.characters)) {
    if (character.custom || !Object.hasOwn(initial.characters, id)) characters[id] = cloneCharacter(character);
  }

  return reconcileGiftItems({
    ...initial,
    screen: world.screen,
    soundEnabled: world.soundEnabled,
    characters,
    items,
    props,
    decor: Object.fromEntries(Object.entries(world.decor).map(([key, room]) => [key, {
      ...room,
      furniture: Object.fromEntries(Object.entries(room.furniture).map(([id, furniture]) => [id, { ...furniture }])),
    }])),
    secrets: { ...world.secrets },
    gifts: {
      ...world.gifts,
      claimedGiftIds: [...world.gifts.claimedGiftIds],
      packages: Object.fromEntries(Object.entries(world.gifts.packages).map(([id, gift]) => [id, { ...gift }])),
    },
  });
}
