import { describe, expect, it } from 'vitest';
import { BEDROOM_POT_ID, MARKET_COLOR_IDS, MARKET_PLANT_ID, PICTURE_ID } from '../../src/content/activities';
import { placeCharacter } from '../../src/characters/characters';
import { createInitialWorld } from '../../src/world/initial';
import { activateProp, applySalonItem, equipItem } from '../../src/world/interactions';
import { restoreWorld } from '../../src/world/restore';
import { applyDiscovery, BALLOON_BUTTON_ID, DISCOVERIES, GOLD_KEY_ID, MARKET_COMPARTMENT_ID, SAFE_ID } from '../../src/world/secrets';
import type { WorldState } from '../../src/world/types';

const enter = (screen: WorldState['screen']): WorldState => ({ ...createInitialWorld(), screen });

function seat(world: WorldState, x: number): WorldState {
  return placeCharacter(world, 'lia', { kind: 'room', building: 'salon', roomId: 'style', x, y: 356 });
}

function givePizza(world: WorldState): WorldState {
  return { ...world, items: { ...world.items, slice: { id: 'slice', kind: 'pizza-slice',
    placement: { kind: 'surface', building: 'market', roomId: 'shop', surfaceId: 'floor', x: 180, y: 40 } } } };
}

describe('discoveries', () => {
  it('safe_requires_picture_and_key', () => {
    const world = enter('apartment');
    const keyDrop = { kind: 'item-dropped-on-prop', propId: SAFE_ID, itemId: GOLD_KEY_ID } as const;
    const hidden = activateProp(world, BEDROOM_POT_ID);
    expect(hidden.items[GOLD_KEY_ID]?.kind).toBe('gold-key');
    expect(activateProp(hidden, BEDROOM_POT_ID)).toBe(hidden);
    expect(applyDiscovery(hidden, keyDrop)).toBe(hidden);

    const revealed = activateProp(world, PICTURE_ID);
    expect(applyDiscovery(revealed, keyDrop)).toBe(revealed);
    expect(activateProp(revealed, SAFE_ID)).toBe(revealed);
    expect(applyDiscovery(revealed, { ...keyDrop, itemId: 'apartment-bread' })).toBe(revealed);

    const unlocked = applyDiscovery(activateProp(revealed, BEDROOM_POT_ID), keyDrop);
    expect(unlocked.secrets[DISCOVERIES.safe]).toBe(true);
    expect(unlocked.props[SAFE_ID].open).toBe(true);
    expect(unlocked.items[GOLD_KEY_ID].placement.kind).toBe('removed');
    expect(Object.values(unlocked.items).filter(({ id }) => id.startsWith('secret-safe-')).map(({ kind }) => kind))
      .toEqual(['crown', 'diamond', 'superhero-cape', 'mascot']);
    expect(applyDiscovery(unlocked, keyDrop)).toBe(unlocked);
    expect(restoreWorld(unlocked).secrets).toEqual(unlocked.secrets);
    expect(restoreWorld(unlocked).items[GOLD_KEY_ID].placement).toEqual({ kind: 'removed' });
    expect(restoreWorld(unlocked).items['secret-safe-crown']).toEqual(unlocked.items['secret-safe-crown']);
    expect(restoreWorld(unlocked).props[SAFE_ID]).toEqual(unlocked.props[SAFE_ID]);
    expect(restoreWorld(unlocked).props[SAFE_ID].open).toBe(true);
  });

  it('recreates a consumed gold key so the safe chain survives a wipe', () => {
    let world = enter('apartment');
    world = activateProp(world, BEDROOM_POT_ID);
    // Simulate the post-wipe state: key record survives as removed while secrets are cleared.
    world = { ...world, items: { ...world.items, [GOLD_KEY_ID]: { ...world.items[GOLD_KEY_ID], placement: { kind: 'removed' } } }, secrets: {} };
    const recreated = activateProp(world, BEDROOM_POT_ID);
    expect(recreated.items[GOLD_KEY_ID].placement.kind).toBe('surface');
    expect(recreated.props[BEDROOM_POT_ID].mode).toBe(1);
    // The unlocked chain still works: recreate → drop on safe.
    const unlocked = applyDiscovery(activateProp(activateProp(recreated, PICTURE_ID), BEDROOM_POT_ID), {
      kind: 'item-dropped-on-prop', propId: SAFE_ID, itemId: GOLD_KEY_ID,
    });
    expect(unlocked.secrets[DISCOVERIES.safe]).toBe(true);
  });

  it('unlocks by discovery state even when the safe prop was left open after a partial wipe', () => {
    const unlocked = applyDiscovery(activateProp(activateProp(enter('apartment'), PICTURE_ID), BEDROOM_POT_ID), {
      kind: 'item-dropped-on-prop', propId: SAFE_ID, itemId: GOLD_KEY_ID,
    });
    // Simulate the partial-wipe state: secret cleared but safe prop left open.
    const partial = { ...unlocked, secrets: {} };
    const reUnlocked = applyDiscovery(activateProp(activateProp(partial, PICTURE_ID), BEDROOM_POT_ID), {
      kind: 'item-dropped-on-prop', propId: SAFE_ID, itemId: GOLD_KEY_ID,
    });
    expect(reUnlocked.secrets[DISCOVERIES.safe]).toBe(true);
    expect(reUnlocked.items['secret-safe-crown']).toEqual(unlocked.items['secret-safe-crown']);
  });

  it('market_sequence_uses_blue_yellow_red', () => {
    const [blue, yellow, red] = MARKET_COLOR_IDS;
    const world = enter('market');
    expect(activateProp(world, BALLOON_BUTTON_ID, 10)).toBe(world);
    const movedPlant = activateProp(world, MARKET_PLANT_ID);
    const balloon = activateProp(movedPlant, BALLOON_BUTTON_ID, 10);
    expect(balloon.props[BALLOON_BUTTON_ID].until).toBeGreaterThan(10);
    expect(balloon.secrets[DISCOVERIES.market]).toBeUndefined();
    expect(balloon.items).toBe(world.items);
    const sequence = (initial: WorldState, buttons: string[]) => buttons.reduce((next, id) => activateProp(next, id), initial);
    expect(sequence(balloon, [red, yellow, blue]).secrets[DISCOVERIES.market]).toBeUndefined();
    expect(sequence(balloon, [blue, red, yellow, red]).secrets[DISCOVERIES.market]).toBeUndefined();
    const unlocked = sequence(balloon, [blue, yellow, blue, yellow, red]);
    expect(unlocked.secrets[DISCOVERIES.market]).toBe(true);
    expect(Object.values(unlocked.items).filter(({ id }) => id.startsWith('secret-market-')).map(({ kind }) => kind))
      .toEqual(['gold-cake', 'chef-hat']);
    expect(sequence(unlocked, [blue, yellow, red])).toBe(unlocked);
    const restored = restoreWorld(unlocked);
    expect(restored.props[MARKET_COMPARTMENT_ID]).toEqual(unlocked.props[MARKET_COMPARTMENT_ID]);
    expect(restored.props[MARKET_COMPARTMENT_ID].open).toBe(true);
    expect(restored.items['secret-market-cake']).toEqual(unlocked.items['secret-market-cake']);
  });

  it('salon_requires_spray_and_tiara_in_main_chair', () => {
    const second = seat(enter('salon'), 175);
    const tiara = 'salon-outfit-star-tiara';
    const spray = 'salon-shine';
    const equipped = equipItem(second, 'lia', tiara, 'head');
    const wrongChair = applySalonItem(equipped, 'lia', spray)!;
    expect(wrongChair.secrets[DISCOVERIES.salon]).toBeUndefined();
    const main = seat(enter('salon'), 74);
    const styled = applySalonItem(main, 'lia', spray)!;
    expect(styled.secrets[DISCOVERIES.salon]).toBeUndefined();
    expect(equipItem(styled, 'lia', tiara, 'left').secrets[DISCOVERIES.salon]).toBeUndefined();
    const unlocked = equipItem(styled, 'lia', tiara, 'head');
    expect(unlocked.secrets[DISCOVERIES.salon]).toBe(true);
    expect(unlocked.items['secret-salon-dress']?.kind).toBe('gala-dress');
    expect(applySalonItem(unlocked, 'lia', spray)!.items).toBe(unlocked.items);
    expect(seat(wrongChair, 74).secrets[DISCOVERIES.salon]).toBe(true);
  });

  it('gamepad_and_pizza_on_same_character_spawn_one_pet', () => {
    const controller = 'apartment-controller';
    const world = givePizza(enter('market'));
    const inShop = (state: WorldState, id: string) => placeCharacter(state, id,
      { kind: 'room', building: 'market', roomId: 'shop', x: 180, y: 405 });
    const together = inShop(inShop(world, 'lia'), 'bento');
    const holding = equipItem(together, 'lia', controller, 'left');
    const split = equipItem(holding, 'bento', 'slice', 'right');
    expect(split.secrets[DISCOVERIES.combo]).toBeUndefined();
    expect(equipItem(split, 'lia', 'slice', 'left').secrets[DISCOVERIES.combo]).toBeUndefined();
    const unlocked = equipItem(split, 'lia', 'slice', 'right');
    expect(unlocked.secrets[DISCOVERIES.combo]).toBe(true);
    const pet = unlocked.items['secret-combo-pet'];
    expect(pet).toMatchObject({ kind: 'confetti-mascot',
      placement: { kind: 'surface', building: 'market', roomId: 'shop' } });

    const holdingPet = equipItem(unlocked, 'bento', pet.id, 'left');
    const carriedPet = placeCharacter(holdingPet, 'bento', {
      kind: 'room', building: 'post', roomId: 'mailroom', x: 180, y: 405,
    });
    expect(carriedPet.items[pet.id].placement).toEqual({ kind: 'hand', characterId: 'bento', slot: 'left' });
    const retry = equipItem(equipItem(carriedPet, 'lia', 'slice', 'left'), 'lia', controller, 'right');
    expect(retry.items[pet.id]).toEqual(carriedPet.items[pet.id]);
    expect(Object.values(retry.items).filter(({ kind }) => kind === 'confetti-mascot')).toHaveLength(1);
  });
});
