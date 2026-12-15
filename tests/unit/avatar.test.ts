import { describe, expect, it } from 'vitest';
import { defaultAvatarDraft, saveAvatar } from '../../src/characters/creator';
import { placeCharacter } from '../../src/characters/characters';
import { createInitialWorld } from '../../src/world/initial';
import { equipItem, setHairDye } from '../../src/world/interactions';

describe('avatar creation and salon', () => {
  it('allows_four_created_avatars_and_edit_at_capacity', () => {
    let world = createInitialWorld();
    for (let index = 0; index < 4; index++) world = saveAvatar(world, defaultAvatarDraft());
    const created = Object.values(world.characters).filter(({ custom }) => custom);
    expect(created).toHaveLength(4);
    expect(Object.values(world.characters).filter(({ custom }) => !custom)).toHaveLength(6);
    expect(saveAvatar(world, defaultAvatarDraft())).toBe(world);
    const { id } = created[0];
    world = placeCharacter(world, id, { kind: 'room', building: 'salon', roomId: 'style', x: 180, y: 410 });
    world = equipItem(world, id, 'apartment-backpack', 'torso');
    world = equipItem(world, id, 'market-apple', 'left');
    const edited = saveAvatar(world, { ...defaultAvatarDraft(), id, skin: 'rose' });
    expect(edited.characters[id]).toMatchObject({
      id, appearance: { skin: 'f2ad8b' }, placement: world.characters[id].placement,
    });
    expect(edited.items).toBe(world.items);
    expect(Object.keys(edited.characters)).toEqual(Object.keys(world.characters));
    expect(saveAvatar(world, { ...defaultAvatarDraft(), id: 'lia' })).toBe(world);
    expect(saveAvatar(world, { ...defaultAvatarDraft(), id, skin: 'unknown' })).toBe(world);
  });

  it('washing_dye_restores_base_hair_color', () => {
    const world = saveAvatar(createInitialWorld(), { ...defaultAvatarDraft(), hair: 'peach' });
    const id = Object.values(world.characters).find(({ custom }) => custom)!.id;
    const base = world.characters[id].appearance.hair;
    const dyed = setHairDye(world, id, 'lilac');
    expect(dyed.characters[id].appearance).toMatchObject({ hair: base, dye: 'b491dc' });
    expect(setHairDye(dyed, id, 'unknown')).toBe(dyed);
    const washed = setHairDye(dyed, id, null);
    expect(washed.characters[id].appearance).toEqual(world.characters[id].appearance);
  });
});
