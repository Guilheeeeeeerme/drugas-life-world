import { expect, test } from 'vitest';
import { editRoom } from '../../src/decor/editor';
import { resolveDrop } from '../../src/game/drop';
import { createInitialWorld, FRIDGE_ID } from '../../src/world/initial';
import { activateProp, completeTimedProps, slicePizza } from '../../src/world/interactions';
import { loadWorld, saveWorld } from '../../src/world/persistence';

test('removed_storage_spills_contents_into_same_room', () => {
  let world = editRoom(createInitialWorld(), 'bedroom', { kind: 'add', id: 'my-storage', catalogId: 'mint-cupboard' });
  const target = { kind: 'container', containerId: 'my-storage', x: 31, y: 30 } as const;
  expect(resolveDrop(world, 'apartment-backpack', target)).toBe(world);
  world = resolveDrop(activateProp(world, 'my-storage'), 'apartment-backpack', target);
  expect(world.items['apartment-backpack'].placement).toEqual(target);
  world = editRoom(world, 'bedroom', { kind: 'move', id: 'my-storage', x: 205, y: 417 });
  expect(world.items['apartment-backpack'].placement).toEqual(target);
  world = editRoom(world, 'bedroom', { kind: 'remove', id: 'my-storage' });
  expect(world.decor.bedroom.furniture['my-storage']).toBeUndefined();
  expect(world.items['apartment-backpack'].placement).toEqual({ kind: 'surface', building: 'apartment', roomId: 'bedroom', surfaceId: 'floor', x: 205, y: 77 });
  expect(world.items['apartment-backpack-token'].placement).toMatchObject({ kind: 'container', containerId: 'apartment-backpack' });
});

test('mirrored_item_persists_after_reload', () => {
  let world = editRoom(createInitialWorld(), 'bedroom', { kind: 'add', id: 'my-sofa', catalogId: 'berry-sofa' });
  world = editRoom(world, 'bedroom', { kind: 'mirror', id: 'my-sofa' });
  const data = new Map<string, string>();
  const storage = {
    get length() { return data.size; },
    clear: () => data.clear(),
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    removeItem: (key: string) => { data.delete(key); },
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  expect(saveWorld(storage, world)).toBe(true);
  expect(loadWorld(storage).decor.bedroom.furniture['my-sofa']).toMatchObject({ catalogId: 'berry-sofa', mirrored: true });
});

test('fridge_has_exactly_eight_slots', () => {
  let world = activateProp(createInitialWorld(), FRIDGE_ID);
  const point = { kind: 'container', containerId: FRIDGE_ID, x: 31, y: 68 } as const;
  const candidates = ['apartment-bread', 'apartment-cheese', 'apartment-mug', 'market-bread', 'market-cheese', 'market-egg', 'market-apple'];
  for (const id of candidates) {
    const loaded = resolveDrop(world, id, point);
    expect(loaded.items[id].placement).toMatchObject(point);
    world = loaded;
  }
  expect(resolveDrop(world, 'market-apple-2', point)).toBe(world);
  expect(resolveDrop(world, 'apartment-bread', { ...point, x: 21 }).items['apartment-bread'].placement).toMatchObject({ x: 21 });
});

test('microwave_finishes_after_three_seconds', () => {
  const id = 'apartment-kitchen-microwave';
  const start = activateProp(createInitialWorld(), id, 10_000);
  expect(start.props[id]).toMatchObject({ until: 13_000, mode: 1 });
  expect(activateProp(start, id, 11_000)).toBe(start);
  expect(completeTimedProps(start, 12_999)).toBe(start);
  expect(completeTimedProps(start, 13_000).props[id]).toEqual({ kind: 'microwave', mode: 2 });
});

test('scenery_toggles_electronics_and_water', () => {
  let world = createInitialWorld();
  const tv = 'apartment-kitchen-tv';
  for (const animation of [1, 2, 3, 0]) {
    world = activateProp(world, tv);
    expect(world.props[tv].mode).toBe(animation);
  }
  for (const id of ['apartment-kitchen-light', 'apartment-kitchen-window', 'apartment-kitchen-sink', 'apartment-bathroom-shower']) {
    world = activateProp(world, id);
    expect(world.props[id].mode).toBe(1);
    world = activateProp(world, id);
    expect(world.props[id].mode).toBe(0);
  }
  world = activateProp(world, 'apartment-bathroom-curtain');
  expect(world.props['apartment-bathroom-curtain'].open).toBe(true);
  world = activateProp(world, 'apartment-bathroom-toilet', 5000);
  expect(completeTimedProps(world, 6200).props['apartment-bathroom-toilet'].mode).toBe(0);
});

test('checkout_advances_products_and_restock_only_replaces_marked_shelf_stock', () => {
  let world = createInitialWorld();
  const checkout = { kind: 'surface', building: 'market', roomId: 'shop', surfaceId: 'checkout', x: 35, y: 0 } as const;
  world = resolveDrop(world, 'market-mug', checkout);
  world = resolveDrop(world, 'market-bread', checkout);
  expect(activateProp(world, 'market-scanner', 500)).toBe(world);
  world = activateProp(world, 'market-register');
  expect(world.items['market-bread'].placement).toEqual({ ...checkout, x: 69 });
  expect(activateProp(world, 'market-scanner', 500).props['market-scanner']).toMatchObject({ mode: 1, until: 1200 });
  world = activateProp(world, 'market-restock');
  expect(world.items['market-bread-stock-1'].placement).toMatchObject({ surfaceId: 'middle-shelf' });
  expect(world.items['market-mug-stock-1']).toBeUndefined();
  expect(world.items['market-money-stock-1']).toBeUndefined();
  expect(activateProp(world, 'market-restock')).toBe(world);
});

test('the new world supplies real ingredients_and_working_recipe_stations', () => {
  const cases = [
    { id: 'apartment-kitchen-pot', input: ['market-pasta', 'market-tomato'], result: 'cooked-pasta' },
    { id: 'apartment-kitchen-oven', input: ['market-pasta', 'market-tomato', 'market-cheese'], result: 'pizza' },
    { id: 'apartment-kitchen-oven', input: ['market-flour', 'market-egg', 'market-strawberry'], result: 'strawberry-cake' },
    { id: 'apartment-kitchen-pan', input: ['market-egg'], result: 'fried-egg' },
    { id: 'apartment-bathroom-washer', input: ['apartment-clothes', 'market-soap'], result: 'clean-clothes' },
    { id: 'market-coffee', input: ['market-cafe-cup'], result: 'foamy-coffee' },
    { id: 'market-chocolate', input: ['market-cafe-cup'], result: 'hot-chocolate' },
    { id: 'market-blender', input: ['market-milk', 'market-banana'], result: 'smoothie' },
    { id: 'market-griddle', input: ['market-bread', 'market-sausage'], result: 'hot-dog' },
  ];
  for (const { id, input, result } of cases) {
    let world = createInitialWorld();
    if (world.props[id].open === false) world = activateProp(world, id);
    for (const itemId of input) world = resolveDrop(world, itemId, { kind: 'container', containerId: id, x: 24, y: 35 });
    world = activateProp(world, id);
    const dish = Object.values(world.items).find(({ kind }) => kind === result);
    expect(dish).toBeDefined();
    expect(dish?.placement).toMatchObject({ kind: 'container', containerId: id });
    if (dish?.kind === 'pizza') {
      const cut = slicePizza(world, dish.id);
      expect(Object.values(cut.items).filter(({ kind }) => kind === 'pizza-slice')).toHaveLength(2);
    }
  }
});
