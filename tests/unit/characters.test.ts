import { describe, expect, it } from 'vitest';
import { placeCharacter, setExpression } from '../../src/characters/characters';
import { createInitialWorld } from '../../src/world/initial';
import { equipItem, giveItem } from '../../src/world/interactions';
import type { CharacterPlacement } from '../../src/world/types';

const apartment: CharacterPlacement = { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 };
const market: CharacterPlacement = { kind: 'room', building: 'market', roomId: 'shop', x: 200, y: 390 };

describe('characters', () => {
  it('moving_character_transfers_backpack_and_contents_once', () => {
    const initial = createInitialWorld();
    const placed = placeCharacter(initial, 'lia', apartment);
    const equipped = equipItem(placed, 'lia', 'apartment-backpack', 'torso');
    const carrying = equipItem(equipped, 'lia', 'market-apple', 'left');
    const moved = placeCharacter(carrying, 'lia', market);

    expect(Object.keys(moved.characters)).toEqual(Object.keys(initial.characters));
    expect(Object.keys(moved.items)).toEqual(Object.keys(initial.items));
    expect(moved.characters.lia.placement).toEqual(market);
    expect(Object.values(moved.characters).filter((entry) => entry.id === 'lia')).toHaveLength(1);
    expect(Object.values(moved.characters).filter(({ placement }) => placement.kind === 'room' && placement.building === 'apartment')).toEqual([]);
    expect(moved.items).toBe(carrying.items);
    expect(moved.items['apartment-backpack'].placement).toEqual({ kind: 'worn', characterId: 'lia', slot: 'torso' });
    expect(moved.items['apartment-backpack-token'].placement).toMatchObject({ kind: 'container', containerId: 'apartment-backpack' });
    expect(moved.items['market-apple'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
  });

  it('fills_free_hand_then_replaces_right', () => {
    let world = placeCharacter(createInitialWorld(), 'lia', apartment);
    for (const id of ['apartment-bread', 'apartment-cheese', 'apartment-apple']) world = giveItem(world, 'lia', id);
    expect(world.items['apartment-bread'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
    expect(world.items['apartment-apple'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'right' });
    expect(world.items['apartment-cheese'].placement).toMatchObject({ kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'floor' });
    world = equipItem(world, 'lia', 'market-egg', 'left');
    expect(world.items['market-egg'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
    expect(world.items['apartment-bread'].placement).toMatchObject({ kind: 'surface', roomId: 'kitchen' });
  });

  it('old_clothes_remain_as_world_item', () => {
    const world = placeCharacter(createInitialWorld(), 'lia', apartment);
    const changed = equipItem(world, 'lia', 'apartment-cap', 'head');
    expect(Object.keys(changed.items)).toEqual(Object.keys(world.items));
    expect(changed.items['apartment-cap'].placement).toEqual({ kind: 'worn', characterId: 'lia', slot: 'head' });
    expect(changed.items['lia-beret'].placement).toMatchObject({
      kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'floor',
    });
    expect(equipItem(changed, 'lia', 'apartment-apple', 'head')).toBe(changed);
  });

  it('seated_pose_does_not_erase_expression', () => {
    const world = setExpression(createInitialWorld(), 'lia', 'love');
    const seated = placeCharacter(world, 'lia', { ...apartment, x: 63, y: 419 });
    expect(seated.characters.lia).toMatchObject({ pose: 'seated', expression: 'love' });
    expect(placeCharacter(seated, 'lia', market).characters.lia).toMatchObject({ pose: 'standing', expression: 'love' });
    expect(placeCharacter(seated, 'lia', { kind: 'drawer' }).characters.lia.expression).toBe('love');
  });
});
