import { expect, test } from 'vitest';
import { resolveDrop, targetBelowPointer } from '../../src/game/drop';
import { createInitialWorld } from '../../src/world/initial';

test('drop_uses_topmost_valid_surface_below_pointer', () => {
  const world = createInitialWorld();
  const surfaces = [
    { kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'floor', x: 0, y: 318, width: 360, height: 160 },
    { kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'counter', x: 104, y: 270, width: 150, height: 20 },
    { kind: 'container', containerId: 'apartment-kitchen-cabinet', x: 126, y: 190, width: 72, height: 88 },
  ] as const;

  const target = targetBelowPointer(world, 'apartment-bread', surfaces, { x: 140, y: 209 });
  expect(target).toEqual({ kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'counter', x: 36, y: 0 });
  expect(resolveDrop(world, 'apartment-bread', target!).items['apartment-bread'].placement).toEqual(target);
});

test('rejects_container_cycles', () => {
  const world = createInitialWorld();
  world.items.box = { id: 'box', kind: 'box', placement: { kind: 'removed' } };
  world.items.bag = { id: 'bag', kind: 'bag', placement: { kind: 'container', containerId: 'box', x: 4, y: 5 } };
  expect(resolveDrop(world, 'box', { kind: 'container', containerId: 'bag', x: 0, y: 0 })).toBe(world);
  expect(resolveDrop(world, 'box', { kind: 'container', containerId: 'box', x: 0, y: 0 })).toBe(world);
});
