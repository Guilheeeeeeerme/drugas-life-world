import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { placeCharacter } from '../characters/characters';
import { BEDROOM_POT_ID, PICTURE_ID } from '../content/activities';
import { editRoom } from '../decor/editor';
import { resolveDrop } from '../game/drop';
import { advanceGiftDay, claimGift, tapGift } from './gifts';
import { COOKER_ID, createInitialWorld } from './initial';
import { activateProp, consumeItem, equipItem } from './interactions';
import { prepareRecipe } from './recipes';
import { restoreWorld } from './restore';
import { applyDiscovery, GOLD_KEY_ID, SAFE_ID } from './secrets';
import type { Character, WorldState } from './types';

const FIXTURE_DIR = 'shared/fixtures';

/** Same domain steps as tests/e2e/first-playable.spec.ts through hot sandwich. */
export function buildAfterSandwichWorld(): WorldState {
  const kitchen = { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 } as const;
  let world: WorldState = { ...createInitialWorld(), screen: 'apartment' };
  world = placeCharacter(world, 'lia', kitchen);
  world = equipItem(world, 'lia', 'market-bread', 'left');
  world = equipItem(world, 'lia', 'market-cheese', 'right');
  const inCooker = (x: number, y: number) => ({ kind: 'container', containerId: COOKER_ID, x, y } as const);
  world = resolveDrop(world, 'market-bread', inCooker(25, 25));
  world = resolveDrop(world, 'market-cheese', inCooker(45, 25));
  return prepareRecipe(world, COOKER_ID);
}

export function buildAfterRestoreKeepsDecorWorld(): WorldState {
  let world: WorldState = { ...createInitialWorld(), screen: 'apartment', soundEnabled: false };
  world = placeCharacter(world, 'lia', { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 });
  world = equipItem(world, 'lia', 'apartment-bread', 'left');
  world = consumeItem(world, 'lia', 'apartment-apple');
  world = editRoom(world, 'bedroom_main', { kind: 'add', id: 'fixture-cupboard', catalogId: 'mint-cupboard', x: 220, y: 420 });
  world = activateProp(world, 'fixture-cupboard');
  world = resolveDrop(world, 'apartment-cheese', { kind: 'container', containerId: 'fixture-cupboard', x: 24, y: 35 });
  world = editRoom(world, 'bedroom_main', { kind: 'add', id: 'fixture-screen', catalogId: 'mint-screen', x: 80, y: 300 });
  world = activateProp(world, 'fixture-screen');
  world = {
    ...world,
    props: { ...world.props, 'fixture-screen': { ...world.props['fixture-screen'], until: 1_700_000_000_123 } },
  };

  world = activateProp(world, PICTURE_ID);
  world = activateProp(world, BEDROOM_POT_ID);
  world = applyDiscovery(world, { kind: 'item-dropped-on-prop', propId: SAFE_ID, itemId: GOLD_KEY_ID });
  const custom: Character = {
    id: 'fixture-custom', name: 'Fixture Custom', custom: true, expression: 'love',
    appearance: { skin: 'f2ad8b', hair: '53314a' }, pose: 'seated', furnitureId: 'fixture-cupboard',
    placement: { kind: 'room', building: 'apartment', roomId: 'bedroom_main', x: 220, y: 411 },
  };
  const fixedSupport: Character = {
    id: 'fixture-fixed-support', name: 'Fixture Fixed', custom: true, expression: 'smile',
    appearance: { skin: 'b97757' }, furnitureId: null, placement: { kind: 'drawer' },
  };
  world = { ...world, characters: { ...world.characters, [custom.id]: custom, [fixedSupport.id]: fixedSupport } };

  world = claimGift(world, '2026-12-15');
  const firstPackage = 'post-package-handheld-console';
  world = tapGift(tapGift(tapGift(world, firstPackage), firstPackage), firstPackage);
  world = {
    ...world,
    items: {
      ...world.items,
      'post-gift-handheld-console': {
        ...world.items['post-gift-handheld-console'],
        placement: { kind: 'surface', building: 'market', roomId: 'shop', surfaceId: 'floor', x: 88, y: 44 },
      },
    },
  };
  world = advanceGiftDay(world);
  world = claimGift(world, '2026-12-15');
  world = tapGift(world, 'post-package-plush');
  return restoreWorld(world);
}

export function dumpFixtures(): void {
  mkdirSync(FIXTURE_DIR, { recursive: true });
  const serialize = (state: WorldState) => `${JSON.stringify(state, null, 2)}\n`;
  writeFileSync(join(FIXTURE_DIR, 'initial-world.json'), serialize(createInitialWorld()));
  writeFileSync(join(FIXTURE_DIR, 'after-sandwich.json'), serialize(buildAfterSandwichWorld()));
  writeFileSync(join(FIXTURE_DIR, 'after-restore-keeps-decor.json'), serialize(buildAfterRestoreKeepsDecorWorld()));
}