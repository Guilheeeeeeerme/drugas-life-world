import { describe, expect, it } from 'vitest';
import { placeCharacter } from '../../src/characters/characters';
import { editRoom } from '../../src/decor/editor';
import { resolveDrop } from '../../src/game/drop';
import { claimGift, tapGift } from '../../src/world/gifts';
import { createInitialWorld } from '../../src/world/initial';
import { activateProp, consumeItem, equipItem } from '../../src/world/interactions';
import { factoryWipeWorld, restoreWorld } from '../../src/world/restore';
import { DISCOVERIES } from '../../src/world/secrets';
import type { Character, WorldState } from '../../src/world/types';

function openFirstGift(world: WorldState): WorldState {
  const claimed = claimGift(world, '2026-12-15');
  const id = Object.keys(claimed.gifts.packages)[0];
  return tapGift(tapGift(tapGift(claimed, id), id), id);
}

describe('restore matrix', () => {
  it('factory wipe resets creative state but keeps the audio preference', () => {
    const initial = createInitialWorld();
    const wiped = factoryWipeWorld({
      ...initial,
      soundEnabled: false,
      secrets: { [DISCOVERIES.safe]: true },
      gifts: { ...initial.gifts, dayOffset: 3, claimedGiftIds: ['crown'] },
    });
    expect(wiped).toEqual({ ...initial, soundEnabled: false });
  });
  it('resets native props and inventories, including consumed native items', () => {
    const initial = createInitialWorld();
    let world = placeCharacter(initial, 'lia', { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 });
    world = activateProp(world, 'apartment-kitchen-cabinet');
    world = consumeItem(world, 'lia', 'apartment-bread');

    const restored = restoreWorld(world);
    expect(restored.props['apartment-kitchen-cabinet']).toEqual(initial.props['apartment-kitchen-cabinet']);
    expect(restored.items['apartment-bread']).toEqual(initial.items['apartment-bread']);
    expect(restored.characters.lia.placement).toEqual({ kind: 'drawer' });
  });

  it('keeps creative work, player-moved items, equipment, discoveries and inert building slices', () => {
    let world = createInitialWorld();
    world = editRoom(world, 'bedroom_main', { kind: 'add', id: 'fixture-cupboard', catalogId: 'mint-cupboard', x: 220, y: 420 });
    world = activateProp(world, 'fixture-cupboard');
    world = resolveDrop(world, 'apartment-cheese', { kind: 'container', containerId: 'fixture-cupboard', x: 24, y: 35 });
    world = placeCharacter(world, 'lia', { kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410 });
    world = equipItem(world, 'lia', 'apartment-bread', 'left');
    const custom: Character = {
      id: 'fixture-custom', name: 'Custom', custom: true, expression: 'love',
      appearance: { skin: 'f2ad8b' }, pose: 'seated', furnitureId: 'fixture-cupboard',
      placement: { kind: 'room', building: 'apartment', roomId: 'bedroom_main', x: 220, y: 411 },
    };
    world = {
      ...world,
      soundEnabled: false,
      characters: { ...world.characters, [custom.id]: custom },
      secrets: { [DISCOVERIES.safe]: true },
      decor: {
        ...world.decor,
        'school:classroom': { furniture: { 'future-decor': { catalogId: 'rose-bed', x: 100, y: 320, mirrored: false } } },
      },
      props: { ...world.props, 'school-future-prop': { kind: 'screen', mode: 1 } },
      items: {
        ...world.items,
        'school-future-item': {
          id: 'school-future-item', kind: 'chalk',
          placement: { kind: 'surface', building: 'school', roomId: 'classroom', surfaceId: 'floor', x: 20, y: 30 },
        },
      },
    };

    const restored = restoreWorld(world);
    expect(restored.decor).toEqual(world.decor);
    expect(restored.props['fixture-cupboard']).toEqual(world.props['fixture-cupboard']);
    expect(restored.props['school-future-prop']).toEqual(world.props['school-future-prop']);
    expect(restored.items['apartment-cheese']).toEqual(world.items['apartment-cheese']);
    expect(restored.items['apartment-bread']).toEqual(world.items['apartment-bread']);
    expect(restored.items['school-future-item']).toEqual(world.items['school-future-item']);
    expect(restored.characters['fixture-custom']).toEqual(custom);
    expect(restored.secrets).toEqual(world.secrets);
    expect(restored.soundEnabled).toBe(false);
    expect(restoreWorld(restored)).toEqual(restored);
  });

  it('keeps the exact placed gift and reconciles only genuinely missing claimed gifts', () => {
    let world = openFirstGift(createInitialWorld());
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
    const movedGift = world.items['post-gift-handheld-console'];
    world = claimGift(world, '2026-12-16');
    const secondPackage = Object.keys(world.gifts.packages)[1];
    world = tapGift(tapGift(tapGift(world, secondPackage), secondPackage), secondPackage);
    delete world.items['post-gift-plush'];

    const restored = restoreWorld(world);
    expect(restored.items['post-gift-handheld-console']).toEqual(movedGift);
    expect(restored.items['post-gift-plush']).toMatchObject({
      kind: 'plush', placement: { kind: 'surface', building: 'post', roomId: 'mailroom', surfaceId: 'shelf-upper' },
    });
    expect(restored.gifts).toEqual(world.gifts);
  });
});
