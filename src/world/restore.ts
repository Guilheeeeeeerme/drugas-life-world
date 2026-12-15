import { reconcileGiftItems } from './gifts';
import { createInitialWorld } from './initial';
import type { Character, WorldState } from './types';

export function restoreWorld(world: WorldState): WorldState {
  const restored = createInitialWorld();
  for (const avatar of Object.values(world.characters)) {
    if (!avatar.custom) continue;
    const custom: Character = {
      id: avatar.id,
      name: avatar.name,
      custom: true,
      appearance: { ...avatar.appearance },
      placement: { kind: 'drawer' },
      expression: 'smile',
    };
    restored.characters = { ...restored.characters, [custom.id]: custom };
  }

  return reconcileGiftItems({
    ...restored,
    screen: world.screen,
    soundEnabled: world.soundEnabled,
    gifts: {
      ...world.gifts,
      claimedGiftIds: [...world.gifts.claimedGiftIds],
      packages: Object.fromEntries(Object.entries(world.gifts.packages).map(([id, gift]) => [id, { ...gift }])),
    },
  });
}
