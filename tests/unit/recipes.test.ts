import { describe, expect, it } from 'vitest';
import { recipes } from '../../src/content/recipes';
import { COOKER_ID, createInitialWorld } from '../../src/world/initial';
import { consumeItem } from '../../src/world/interactions';
import { prepareRecipe } from '../../src/world/recipes';
import type { WorldState } from '../../src/world/types';

function loaded(appliance: string, ingredients: string[]): WorldState {
  const world = createInitialWorld();
  world.props[COOKER_ID] = { kind: appliance };
  ingredients.forEach((kind, index) => {
    const id = `input-${index}`;
    world.items[id] = { id, kind, placement: { kind: 'container', containerId: COOKER_ID, x: index * 20, y: 25 } };
  });
  return world;
}

function results(world: WorldState): string[] {
  return Object.values(world.items).filter(({ placement, id }) => !/^input-\d+$/.test(id)
    && placement.kind === 'container' && placement.containerId === COOKER_ID).map(({ kind }) => kind);
}

describe('cooking', () => {
  it('three_ingredients_win_over_two_before_cooking', () => {
    const world = loaded('cooker', ['bread', 'cheese', 'egg', 'apple', 'cheese']);
    expect(results(world)).toEqual([]);
    expect(world.items['input-0'].placement.kind).toBe('container');
    expect(world.items['input-1'].placement.kind).toBe('container');
    const cooked = prepareRecipe(world, COOKER_ID);
    expect(results(cooked)).toEqual(['complete-sandwich', 'eggshell']);
    expect(prepareRecipe(cooked, COOKER_ID)).toBe(cooked);
    for (const id of ['input-0', 'input-1', 'input-2']) {
      expect(cooked.items[id].placement).toEqual({ kind: 'removed' });
      expect(world.items[id].placement.kind).toBe('container');
    }
    for (const id of ['input-3', 'input-4', 'market-bread', 'market-cheese']) {
      expect(cooked.items[id]).toBe(world.items[id]);
    }
  });

  it('invalid_combo_preserves_inputs', () => {
    const world = loaded('cooker', ['bread', 'apple']);
    expect(prepareRecipe(world, COOKER_ID)).toBe(world);
    expect(prepareRecipe(world, 'missing')).toBe(world);
    expect(prepareRecipe(loaded('blender', ['bread', 'cheese']), COOKER_ID).items['input-0'].placement.kind).toBe('container');
  });

  const cases = [
    ['cooker', ['bread', 'cheese'], 'hot-sandwich'],
    ['griddle', ['bread', 'cheese', 'meat'], 'hamburger'],
    ['cooker', ['bread', 'cheese', 'egg'], 'complete-sandwich'],
    ['pot', ['pasta', 'tomato'], 'cooked-pasta'],
    ['oven', ['pasta', 'cheese', 'tomato'], 'pizza'],
    ['oven', ['flour', 'strawberry'], 'decorated-cake'],
    ['oven', ['flour', 'egg', 'strawberry'], 'strawberry-cake'],
    ['blender', ['milk', 'banana'], 'smoothie'],
    ['blender', ['milk', 'strawberry'], 'smoothie'],
    ['pan', ['egg'], 'fried-egg'],
    ['cooker', ['egg'], 'fried-egg'],
    ['griddle', ['sausage', 'bread'], 'hot-dog'],
    ['coffee-machine', ['mug'], 'foamy-coffee'],
    ['chocolate-machine', ['mug'], 'hot-chocolate'],
    ['washer', ['clothes', 'soap'], 'clean-clothes'],
    ['foam-mixer', ['foam-blue', 'foam-yellow'], 'foam-green'],
  ] as const;
  it.each(cases)('%s with %j makes %s', (appliance, ingredients, output) => {
    const world = loaded(appliance, [...ingredients].reverse());
    const cooked = prepareRecipe(world, COOKER_ID);
    expect(results(cooked)[0]).toBe(output);
    expect(Object.values(cooked.items).filter(({ placement, id }) => /^input-\d+$/.test(id) && placement.kind === 'removed')).toHaveLength(ingredients.length);
  });

  it('keeps every recipe outcome in rule data', () => {
    expect(new Set(recipes.map(({ output }) => output))).toEqual(new Set(cases.map(([, , output]) => output)));
  });
});

describe('eating and drinking', () => {
  it('drinking_leaves_empty_cup', () => {
    const world = loaded('coffee-machine', ['mug']);
    world.characters.lia.placement = { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 };
    world.items.drink = { id: 'drink', kind: 'foamy-coffee', placement: { kind: 'hand', characterId: 'lia', slot: 'left' } };
    const next = consumeItem(world, 'lia', 'drink');
    expect(next.items.drink).toEqual({ ...world.items.drink, kind: 'mug' });
    expect(consumeItem(next, 'lia', 'drink')).toBe(next);
  });

  it('eats the selected food and ignores nonfood or an absent character', () => {
    const world = createInitialWorld();
    expect(consumeItem(world, 'lia', 'apartment-bread')).toBe(world);
    world.characters.lia.placement = { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 };
    expect(consumeItem(world, 'lia', 'apartment-cap')).toBe(world);
    const next = consumeItem(world, 'lia', 'apartment-bread');
    expect(next.items['apartment-bread'].placement).toEqual({ kind: 'removed' });
    expect(consumeItem(next, 'lia', 'apartment-bread')).toBe(next);
  });
});
