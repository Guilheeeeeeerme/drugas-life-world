import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { placeCharacter } from '../characters/characters';
import { resolveDrop } from '../game/drop';
import { COOKER_ID, createInitialWorld } from './initial';
import { equipItem } from './interactions';
import { prepareRecipe } from './recipes';
import type { WorldState } from './types';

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

export function dumpFixtures(): void {
  mkdirSync(FIXTURE_DIR, { recursive: true });
  const serialize = (state: WorldState) => `${JSON.stringify(state, null, 2)}\n`;
  writeFileSync(join(FIXTURE_DIR, 'initial-world.json'), serialize(createInitialWorld()));
  writeFileSync(join(FIXTURE_DIR, 'after-sandwich.json'), serialize(buildAfterSandwichWorld()));
}