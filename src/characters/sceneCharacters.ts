import { salonClothes } from '../content/avatarCatalog';
import type { SceneActor, SceneHooks } from '../game/createGame';
import { ROOM_WIDTH } from '../game/camera';
import { contains, resolveDrop, type Point } from '../game/drop';
import { drawItem } from '../game/itemArt';
import { hexToPhaserColor, paletteColor } from '../style/tokens';
import { oval } from '../game/scenes/layout';
import { applySalonItem, blowDry, consumeItem, equipment, equipItem, giveItem, wearSlotFor } from '../world/interactions';
import type { CharacterPlacement, EquipmentSlot } from '../world/types';
import { placeCharacter } from './characters';
import { avatarRise, drawAvatar } from './characterArt';

const handX = 41;

function targets(pose: string | undefined): Record<EquipmentSlot, Point> {
  const rise = avatarRise(pose);
  return {
    left: { x: -handX, y: 52 - rise },
    right: { x: handX, y: 52 - rise },
    head: { x: 0, y: 1 - rise },
    face: { x: 0, y: 15 - rise },
    torso: { x: 0, y: 43 - rise },
    feet: { x: 0, y: 0 },
  };
}

export function inRoom(building: Extract<CharacterPlacement, { kind: 'room' }>['building'], room: { id: string; x: number }, point: Point): CharacterPlacement {
  return { kind: 'room', building, roomId: room.id, x: point.x - room.x, y: point.y };
}

export function characterSceneHooks(
  openExpressions: (id: string) => void,
  onConsume: (name: string, food: string) => void,
): Pick<SceneHooks, 'actors' | 'dropItem'> {
  const actors: NonNullable<SceneHooks['actors']> = (world, building, rooms) => {
    const list: SceneActor[] = [];
    for (const character of Object.values(world.characters)) {
      const { placement, pose } = character;
      if (placement.kind !== 'room' || placement.building !== building) continue;
      const room = rooms.find(({ id }) => id === placement.roomId);
      if (!room) continue;
      const position = { x: room.x + placement.x, y: placement.y };
      const rise = avatarRise(pose);
      const slots = equipment(world, character.id);
      const offsets = targets(pose);
      const items = Object.entries(slots).map(([key, item]) => {
        const slot = key as EquipmentSlot;
        const hand = slot === 'left' || slot === 'right';
        const target = offsets[slot];
        const garment = ['dino-costume', 'superhero-cape', 'gala-dress'].includes(item.kind)
          || salonClothes.some(({ id }) => id === item.kind);
        const clothingOffset = slot === 'torso' && garment ? 15 : 0;
        const offset = { x: target.x, y: target.y + (hand ? 9 : clothingOffset) };
        return {
          item,
          slot,
          offset,
          hand,
          position: {
            x: position.x + offset.x,
            y: position.y + offset.y,
          },
        };
      });
      list.push({
        id: character.id,
        name: character.name,
        position,
        bounds: { x: position.x - 34, y: position.y - rise - 30, width: 68, height: rise + 34 },
        move: (state, point, room) => placeCharacter(state, character.id, inRoom(building, room, point)),
        tap: (state) => { openExpressions(character.id); return state; },
        items: items.map(({ item, position, hand, slot }) => ({
          item,
          position,
          bounds: hand
            ? { x: position.x - 15, y: position.y - 26, width: 30, height: 30 }
            : { x: position.x - 17, y: position.y - 24, width: 34, height: slot === 'torso' ? 17 : 21 },
        })),
        draw(g, origin, scale, hiddenItem) {
          drawAvatar(g, character, origin, scale);
          const skin = hexToPhaserColor(paletteColor('skinFallback'));
          const palm = hexToPhaserColor(paletteColor('cream'));
          for (const slot of ['left', 'right'] as const) {
            if (slots[slot]) continue;
            const hand = offsets[slot];
            oval(g, origin.x + hand.x * scale, origin.y + hand.y * scale, 14 * scale, 14 * scale, palm, 'figure', scale);
            oval(g, origin.x + hand.x * scale, origin.y + hand.y * scale, 10 * scale, 10 * scale, skin);
          }
          for (const { item, offset, hand } of items) {
            if (item.id === hiddenItem) continue;
            drawItem(g, item.kind, {
              x: origin.x + offset.x * scale,
              y: origin.y + offset.y * scale,
            }, scale * (hand ? 0.77 : 1), false, false);
          }
        },
      });
    }
    return list.sort((first, second) => first.position.y - second.position.y);
  };

  return {
    actors,
    dropItem(world, itemId, point, building, rooms) {
      const item = world.items[itemId];
      if (!item) return;
      const crowd = actors(world, building, rooms).reverse();
      for (const actor of crowd) {
        const avatar = world.characters[actor.id];
        const offsets = targets(avatar.pose);
        const relative = { x: point.x - actor.position.x, y: point.y - actor.position.y };
        for (const slot of ['left', 'right'] as const) {
          if (Math.hypot(relative.x - offsets[slot].x, relative.y - offsets[slot].y) <= 19) {
            return equipItem(world, avatar.id, itemId, slot);
          }
        }
        if (building === 'salon' && contains(actor.bounds, point) && relative.y < 27 - avatarRise(avatar.pose)) {
          const styled = applySalonItem(world, avatar.id, item.id);
          if (styled !== undefined) return styled;
        }
        if (item.kind === 'hair-dryer' && contains(actor.bounds, point) && relative.y < 27 - avatarRise(avatar.pose)) {
          return blowDry(world, avatar.id);
        }
        const wear = wearSlotFor(item.kind);
        if (wear && Math.abs(relative.x - offsets[wear].x) <= 28 && Math.abs(relative.y - offsets[wear].y) <= 27) {
          return equipItem(world, avatar.id, itemId, wear);
        }
        if (!contains(actor.bounds, point)) continue;
        if (Math.abs(relative.x) <= 17 && Math.abs(relative.y - (14 - avatarRise(avatar.pose))) <= 10) {
          const next = consumeItem(world, avatar.id, itemId);
          if (next !== world) {
            onConsume(avatar.name, item.kind);
            return next;
          }
        }
        const bag = actor.items?.find(({ item }) => item.kind === 'backpack' && item.placement.kind === 'worn');
        if (bag && itemId !== bag.item.id && Math.abs(relative.x) <= 17 && Math.abs(relative.y - offsets.torso.y + 12) <= 9) {
          return resolveDrop(world, itemId, { kind: 'container', containerId: bag.item.id, x: 0, y: -13 });
        }
        return giveItem(world, avatar.id, itemId);
      }
    },
  };
}
