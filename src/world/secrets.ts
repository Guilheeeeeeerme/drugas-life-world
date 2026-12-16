import { BEDROOM_POT_ID, MARKET_COLOR_IDS, MARKET_PLANT_ID, PICTURE_ID } from '../content/activities';
import { salonStations } from '../content/avatarCatalog';
import type { PropState, WorldItem, WorldState } from './types';

export const SAFE_ID = 'apartment-secret-safe';
export const GOLD_KEY_ID = 'apartment-secret-key';
export const BALLOON_BUTTON_ID = 'market-secret-balloons';
export const MARKET_COMPARTMENT_ID = 'market-secret-compartment';
export const BALLOON_DURATION = 1_550;

export const DISCOVERIES = {
  safe: SAFE_ID,
  market: MARKET_COMPARTMENT_ID,
  salon: 'salon-secret-gala',
  combo: 'secret-controller-pizza',
} as const;

export type DiscoveryEvent =
  | { kind: 'prop-tapped'; propId: string; now: number }
  | { kind: 'item-dropped-on-prop'; propId: string; itemId: string }
  | { kind: 'character-changed'; characterId: string };

const discoveryProps: readonly string[] = [
  PICTURE_ID, BEDROOM_POT_ID, SAFE_ID, MARKET_PLANT_ID, BALLOON_BUTTON_ID, MARKET_COMPARTMENT_ID, ...MARKET_COLOR_IDS,
];

export function isDiscoveryProp(propId: string): boolean {
  return discoveryProps.includes(propId);
}

export function initialDiscoveryProps(): Record<string, PropState> {
  return {
    [SAFE_ID]: { kind: 'safe', open: false },
    [BALLOON_BUTTON_ID]: { kind: 'balloon-button' },
    [MARKET_COMPARTMENT_ID]: { kind: 'secret-compartment', open: false },
  };
}

function floorItem(id: string, kind: string, building: 'apartment' | 'salon', roomId: string, x: number, y: number): WorldItem {
  return { id, kind, placement: { kind: 'surface', building, roomId, surfaceId: 'floor', x, y } };
}

function compartmentItem(id: string, kind: string, containerId: string, x: number): WorldItem {
  return { id, kind, placement: { kind: 'container', containerId, x, y: 35 } };
}

function updateProp(world: WorldState, id: string, update: Partial<PropState>): WorldState {
  return { ...world, props: { ...world.props, [id]: { ...world.props[id], ...update } } };
}

function reward(world: WorldState, discoveryId: string, prizes: WorldItem[]): WorldState {
  const items = { ...world.items };
  for (const prize of prizes) {
    if (!Object.hasOwn(items, prize.id)) items[prize.id] = prize;
  }
  return { ...world, items, secrets: { ...world.secrets, [discoveryId]: true } };
}

function pressMarketColor(world: WorldState, propId: string): WorldState {
  const compartment = world.props[MARKET_COMPARTMENT_ID];
  if (!compartment || world.secrets[DISCOVERIES.market]) return world;
  const sequence: readonly string[] = MARKET_COLOR_IDS;
  const progress = compartment.mode ?? 0;
  const next = propId === sequence[progress] ? progress + 1 : Number(propId === sequence[0]);
  if (next === progress) return world;
  const complete = next === sequence.length;
  const updated = updateProp(world, MARKET_COMPARTMENT_ID, { mode: next, open: complete });
  return complete ? reward(updated, DISCOVERIES.market, [
    compartmentItem('secret-market-cake', 'gold-cake', MARKET_COMPARTMENT_ID, 25),
    compartmentItem('secret-market-hat', 'chef-hat', MARKET_COMPARTMENT_ID, 72),
  ]) : updated;
}

function tapDiscoveryProp(world: WorldState, propId: string, now: number): WorldState {
  const prop = world.props[propId];
  if (!prop) return world;
  if (world.screen === 'apartment') {
    if (propId === PICTURE_ID && prop.mode !== 1) return updateProp(world, propId, { mode: 1 });
    if (propId === BEDROOM_POT_ID && (!Object.hasOwn(world.items, GOLD_KEY_ID) || world.items[GOLD_KEY_ID].placement.kind === 'removed')) {
      const key = floorItem(GOLD_KEY_ID, 'gold-key', 'apartment', 'bedroom_main', 282, 45);
      return { ...updateProp(world, propId, { mode: 1 }), items: { ...world.items, [key.id]: key } };
    }
  }
  if (world.screen !== 'market') return world;
  if (propId === MARKET_PLANT_ID && prop.mode !== 1) return updateProp(world, propId, { mode: 1 });
  if (propId === BALLOON_BUTTON_ID && world.props[MARKET_PLANT_ID]?.mode === 1
    && Number.isFinite(now) && now >= (prop.until ?? 0)) {
    return updateProp(world, propId, { mode: 1, until: now + BALLOON_DURATION });
  }
  if ((MARKET_COLOR_IDS as readonly string[]).includes(propId)) return pressMarketColor(world, propId);
  return world;
}

function unlockSafe(world: WorldState, propId: string, itemId: string): WorldState {
  if (propId !== SAFE_ID || itemId !== GOLD_KEY_ID || world.screen !== 'apartment'
    || world.props[PICTURE_ID]?.mode !== 1 || world.secrets[DISCOVERIES.safe]) return world;

  const key = world.items[itemId];
  if (key?.kind !== 'gold-key' || key.placement.kind === 'removed') return world;
  const unlocked = updateProp(world, SAFE_ID, { open: true });
  return reward({
    ...unlocked,
    items: { ...unlocked.items, [itemId]: { ...key, placement: { kind: 'removed' } } },
  }, DISCOVERIES.safe, [
    compartmentItem('secret-safe-crown', 'crown', SAFE_ID, 19),
    compartmentItem('secret-safe-diamond', 'diamond', SAFE_ID, 55),
    compartmentItem('secret-safe-cape', 'superhero-cape', SAFE_ID, 92),
    floorItem('secret-safe-pet', 'mascot', 'apartment', 'kitchen', 67, 73),
  ]);
}

function characterDiscovery(world: WorldState, characterId: string): WorldState {
  const character = world.characters[characterId];
  const location = character?.placement;
  if (location?.kind !== 'room') return world;
  const { building, roomId, x } = location;
  const main = salonStations[0];
  let next = world;
  if (!world.secrets[DISCOVERIES.salon] && building === 'salon' && roomId === main.roomId
    && x === main.x && location.y === main.y && character.pose === main.pose && character.appearance.shine === 'on') {
    const tiara = world.items['salon-outfit-star-tiara'];
    if (tiara?.kind === 'star-tiara' && tiara.placement.kind === 'worn' && tiara.placement.characterId === characterId
      && tiara.placement.slot === 'head') {
      next = reward(next, DISCOVERIES.salon, [floorItem('secret-salon-dress', 'gala-dress', 'salon', 'style', 126, 81)]);
    }
  }
  if (next.secrets[DISCOVERIES.combo]) return next;
  const hands = Object.values(next.items).filter(({ placement }) => placement.kind === 'hand' && placement.characterId === characterId);
  const controller = hands.find(({ kind }) => kind === 'game-controller');
  const slice = hands.find(({ kind }) => kind === 'pizza-slice');
  if (controller?.placement.kind !== 'hand' || slice?.placement.kind !== 'hand'
    || controller.placement.slot === slice.placement.slot) return next;
  return reward(next, DISCOVERIES.combo, [{
    id: 'secret-combo-pet', kind: 'confetti-mascot',
    placement: { kind: 'surface', building, roomId, surfaceId: 'floor', x: x < 180 ? x + 58 : x - 58, y: 115 },
  }]);
}

export function applyDiscovery(world: WorldState, event: DiscoveryEvent): WorldState {
  switch (event.kind) {
    case 'prop-tapped': return tapDiscoveryProp(world, event.propId, event.now);
    case 'item-dropped-on-prop': return unlockSafe(world, event.propId, event.itemId);
    case 'character-changed': return characterDiscovery(world, event.characterId);
  }
}

export function isMascot(kind: string): boolean {
  return kind === 'mascot' || kind === 'confetti-mascot';
}
