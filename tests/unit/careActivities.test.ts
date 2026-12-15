import { describe, expect, it } from 'vitest';
import { placeCharacter, setExpression } from '../../src/characters/characters';
import { applyCareDrop, CARE_BED_ID, CARE_BELL_ID, CARE_BOWL_ID } from '../../src/content/careActivities';
import { createInitialWorld } from '../../src/world/initial';
import { activateProp } from '../../src/world/interactions';
import { validateWorldState } from '../../src/world/persistence';
import { restoreWorld } from '../../src/world/restore';

describe('care activities', () => {
  it('rings the lobby bell repeatedly without adding timers or progress', () => {
    let world = createInitialWorld();
    world = activateProp(world, CARE_BELL_ID);
    expect(world.props[CARE_BELL_ID].mode).toBe(1);
    world = activateProp(world, CARE_BELL_ID);
    expect(world.props[CARE_BELL_ID]).toEqual({ kind: 'care-bell', mode: 0 });
    expect(world.gifts).toEqual(createInitialWorld().gifts);
  });

  it('applies a bandage to the nearest clinic patient and rejects missing patients or wrong items', () => {
    let world = placeCharacter(createInitialWorld(), 'lia', { kind: 'room', building: 'care', roomId: 'clinic', x: 180, y: 410 });
    world = setExpression(world, 'lia', 'cry');
    const healed = applyCareDrop(world, 'care-bandage', CARE_BED_ID);
    expect(healed.characters.lia.expression).toBe('smile');
    expect(healed.items['care-bandage'].placement).toEqual({ kind: 'removed' });
    expect(validateWorldState(healed)).toBe(true);

    const noPatient = createInitialWorld();
    expect(applyCareDrop(noPatient, 'care-bandage', CARE_BED_ID)).toBe(noPatient);
    expect(applyCareDrop(world, 'school-chalk', CARE_BED_ID)).toBe(world);
    expect(applyCareDrop(world, 'care-bandage', CARE_BOWL_ID)).toBe(world);
  });

  it('feeds the vet mascot once, resets the bowl by tapping, and rejects a missing pet or wrong item', () => {
    const world = createInitialWorld();
    const fed = applyCareDrop(world, 'care-pet-treat', CARE_BOWL_ID);
    expect(fed.items['care-pet-treat'].placement).toEqual({ kind: 'removed' });
    expect(fed.props[CARE_BOWL_ID].mode).toBe(1);
    expect(applyCareDrop(fed, 'care-pet-treat', CARE_BOWL_ID)).toBe(fed);
    expect(activateProp(fed, CARE_BOWL_ID).props[CARE_BOWL_ID].mode).toBe(0);
    expect(fed.items['care-pet-treat'].placement).toEqual({ kind: 'removed' });

    const movedPet = {
      ...world,
      items: {
        ...world.items,
        'care-pet': {
          ...world.items['care-pet'],
          placement: { kind: 'surface', building: 'market', roomId: 'shop', surfaceId: 'floor', x: 100, y: 40 },
        },
      },
    } as const;
    expect(applyCareDrop(movedPet, 'care-pet-treat', CARE_BOWL_ID)).toBe(movedPet);
    expect(applyCareDrop(world, 'school-chalk', CARE_BOWL_ID)).toBe(world);
    expect(restoreWorld(fed).items['care-pet-treat']).toEqual(world.items['care-pet-treat']);
    expect(restoreWorld(fed).props[CARE_BOWL_ID].mode).toBe(0);
  });
});
