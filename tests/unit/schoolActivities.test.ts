import { describe, expect, it } from 'vitest';
import { resolveDrop, resolveDropWithDiagnostics } from '../../src/game/drop';
import { createInitialWorld } from '../../src/world/initial';
import { activateProp } from '../../src/world/interactions';
import { validateWorldState } from '../../src/world/persistence';
import { SCHOOL_BOARD_ID, SCHOOL_LOCKER_ID, SCHOOL_MIXER_ID } from '../../src/content/schoolActivities';

function loadMixer(itemIds: string[]) {
  let world = createInitialWorld();
  for (const id of itemIds) {
    const result = resolveDropWithDiagnostics(world, id, { kind: 'container', containerId: SCHOOL_MIXER_ID, x: 30, y: 30 });
    expect(result.rejectReason).toBeNull();
    world = result.world;
  }
  return world;
}

describe('school activities', () => {
  it('cycles blank sun house stars and back to blank', () => {
    let world = createInitialWorld();
    for (const mode of [1, 2, 3, 0]) {
      world = activateProp(world, SCHOOL_BOARD_ID);
      expect(world.props[SCHOOL_BOARD_ID].mode).toBe(mode);
    }
    expect(world.secrets).toEqual(createInitialWorld().secrets);
  });

  it('opens the locker, persists three items, and rejects a fourth without mutation', () => {
    let world = activateProp(createInitialWorld(), SCHOOL_LOCKER_ID);
    expect(world.props[SCHOOL_LOCKER_ID].open).toBe(true);
    for (const id of ['school-chalk', 'school-foam-blue', 'school-foam-yellow']) {
      world = resolveDrop(world, id, { kind: 'container', containerId: SCHOOL_LOCKER_ID, x: 30, y: 30 });
      expect(world.items[id].placement).toMatchObject({ kind: 'container', containerId: SCHOOL_LOCKER_ID });
    }
    expect(validateWorldState(world)).toBe(true);

    const rejected = resolveDropWithDiagnostics(world, 'apartment-bread', { kind: 'container', containerId: SCHOOL_LOCKER_ID, x: 30, y: 30 });
    expect(rejected.world).toBe(world);
    expect(rejected.rejectReason).toBe('container-full');
    world = activateProp(world, SCHOOL_LOCKER_ID);
    expect(world.props[SCHOOL_LOCKER_ID].open).toBe(false);
    expect(Object.values(world.items).filter(({ placement }) => placement.kind === 'container' && placement.containerId === SCHOOL_LOCKER_ID)).toHaveLength(3);
  });

  it.each([
    ['blue then yellow', ['school-foam-blue', 'school-foam-yellow']],
    ['yellow then blue', ['school-foam-yellow', 'school-foam-blue']],
  ])('mixes green foam with %s', (_name, inputs) => {
    const world = activateProp(loadMixer(inputs), SCHOOL_MIXER_ID);
    const output = Object.values(world.items).find(({ kind }) => kind === 'foam-green');
    expect(output).toBeDefined();
    expect(output?.placement).toMatchObject({ kind: 'container', containerId: SCHOOL_MIXER_ID });
    expect(world.items['school-foam-blue'].placement).toEqual({ kind: 'removed' });
    expect(world.items['school-foam-yellow'].placement).toEqual({ kind: 'removed' });
    expect(world.props[SCHOOL_MIXER_ID].mode).toBe(1);
    expect(activateProp(world, SCHOOL_MIXER_ID)).toBe(world);
    expect(validateWorldState(world)).toBe(true);
  });

  it('preserves same-color and wrong-item mixes and enforces the two-input capacity', () => {
    const sameColor = loadMixer(['school-foam-blue', 'school-foam-blue']);
    expect(activateProp(sameColor, SCHOOL_MIXER_ID)).toBe(sameColor);

    const wrong = loadMixer(['school-foam-blue', 'school-chalk']);
    expect(activateProp(wrong, SCHOOL_MIXER_ID)).toBe(wrong);
    const third = resolveDropWithDiagnostics(wrong, 'school-foam-yellow', { kind: 'container', containerId: SCHOOL_MIXER_ID, x: 30, y: 30 });
    expect(third.world).toBe(wrong);
    expect(third.rejectReason).toBe('container-full');
  });
});
