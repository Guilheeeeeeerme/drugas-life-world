import { salonStations } from '../content/avatarCatalog';
import { decorShapes, findDecor } from '../content/decorCatalog';
import { decorKey } from '../world/packs';
import { applyDiscovery } from '../world/secrets';
import type { Character, CharacterPlacement, Expression, Furniture, WorldState } from '../world/types';

type RestingSpot = { pose: string; y: number; furnitureId?: string | null };

const clampCharacterX = (x: number): number => Math.min(320, Math.max(40, x));

const residents = [
  { id: 'lia', name: 'Lia', skin: 'f2ad8b', hair: '53314a', cut: 'buns', shirt: 'b880bd', accent: 'fee096' },
  { id: 'bento', name: 'Bento', skin: 'b97757', hair: '392838', cut: 'curls', shirt: '8eb698', accent: 'fff3d4' },
  { id: 'nina', name: 'Nina', skin: 'f6c7a6', hair: 'b85c49', cut: 'bob', shirt: 'e58696', accent: 'fff0db' },
  { id: 'davi', name: 'Davi', skin: 'd08b62', hair: '483948', cut: 'sweep', shirt: '79a9c8', accent: 'eaf2c2' },
  { id: 'yara', name: 'Yara', skin: '91604e', hair: '382a3c', cut: 'puffs', shirt: 'ecad66', accent: 'f9e7f8' },
  { id: 'joca', name: 'Joca', skin: 'efb691', hair: '74618f', cut: 'crop', shirt: 'aab1dc', accent: 'ffeab5' },
];

export function createResidents(): Record<string, Character> {
  return Object.fromEntries(residents.map(({ id, name, ...appearance }) => [id, {
    id, name, appearance, custom: false, placement: { kind: 'drawer' }, expression: 'smile',
  }]));
}

export function floorHeight(building: string, roomId: string): number {
  if (building === 'apartment' && roomId === 'bedroom_main') return 340;
  if (building === 'apartment' && roomId === 'bathroom') return 328;
  return building === 'market' ? 319 : 318;
}

function furnitureRestingSpot(furniture: Record<string, Furniture>, x: number, y: number, legacyPose?: string): RestingSpot | undefined {
  for (const [furnitureId, item] of Object.entries(furniture)) {
    const entry = findDecor(item.catalogId);
    if (!entry || !['bed', 'chair', 'sofa', 'pouf'].includes(entry.shape)) continue;
    const [width, height] = decorShapes[entry.shape];
    if (Math.abs(item.x - x) > width / 2 || y < item.y - height - 8 || y > item.y + 5) continue;
    const pose = entry.shape === 'bed' ? 'resting' : 'seated';
    const seatY = item.y - 9;
    if (legacyPose && (legacyPose !== pose || y !== seatY)) continue;
    return { pose, y: seatY, furnitureId };
  }
}

function restingSpot(world: WorldState, { building, roomId, x, y }: Extract<CharacterPlacement, { kind: 'room' }>): RestingSpot {
  if (building === 'apartment') {
    const furnished = furnitureRestingSpot(world.decor[decorKey('apartment', roomId)]?.furniture ?? {}, x, y);
    if (furnished) return furnished;
    if (roomId === 'kitchen' && x >= 26 && x <= 99 && y >= 406 && y <= 447) return { pose: 'seated', y: 440, furnitureId: null };
    if (roomId === 'bedroom_main' && x >= 54 && x <= 224 && y >= 250 && y <= 329) return { pose: 'resting', y: 319, furnitureId: null };
    if (roomId === 'bathroom' && x >= 151 && x <= 296 && y >= 254 && y <= 320) return { pose: 'bathing', y: 310 };
    if (roomId === 'bathroom' && x >= 215 && x <= 319 && y >= 403 && y <= 438) return { pose: 'resting', y: 432, furnitureId: null };
  }
  return { pose: 'standing', y: Math.min(490, Math.max(floorHeight(building, roomId) + 18, y)) };
}

export function relocateFurnitureOccupants(world: WorldState, roomId: string, id: string, previous: Furniture, moved?: Furniture): WorldState['characters'] {
  let characters = world.characters;
  for (const character of Object.values(world.characters)) {
    const { placement, pose, furnitureId } = character;
    if (placement.kind !== 'room' || placement.building !== 'apartment' || placement.roomId !== roomId
      || (pose !== 'seated' && pose !== 'resting')) continue;
    const support = furnitureId === undefined
      ? furnitureRestingSpot(world.decor[decorKey('apartment', roomId)].furniture, placement.x, placement.y, pose)?.furnitureId
      : furnitureId;
    if (support !== id) continue;
    if (characters === world.characters) characters = { ...characters };
    characters[character.id] = {
      ...character,
      placement: moved
        ? { ...placement, x: clampCharacterX(placement.x + moved.x - previous.x), y: moved.y - 9 }
        : { ...placement, y: floorHeight('apartment', roomId) + 18 },
      pose: moved ? pose : 'standing',
      furnitureId: moved ? id : undefined,
    };
  }
  return characters;
}

export function placeCharacter(world: WorldState, id: string, destination: CharacterPlacement): WorldState {
  const character = world.characters[id];
  if (!character) return world;
  if (destination.kind === 'room' && (!Number.isFinite(destination.x) || !Number.isFinite(destination.y))) return world;
  const station = destination.kind === 'room' && destination.building === 'salon'
    ? salonStations.find((spot) => spot.roomId === destination.roomId
      && Math.abs(spot.x - destination.x) <= 34 && Math.abs(spot.y - destination.y) <= 43)
    : undefined;
  const rest: RestingSpot | undefined = destination.kind === 'room' ? station ?? restingSpot(world, destination) : undefined;
  if (station && Object.values(world.characters).some((other) => other.id !== id && other.pose === station.pose
    && other.placement.kind === 'room' && other.placement.building === 'salon'
    && other.placement.roomId === station.roomId && other.placement.x === station.x)) return world;
  const placement = destination.kind === 'room' && rest
    ? { ...destination, x: station?.x ?? clampCharacterX(destination.x), y: rest.y }
    : destination;
  return applyDiscovery({
    ...world,
    characters: { ...world.characters, [id]: { ...character, placement, pose: rest?.pose, furnitureId: rest?.furnitureId } },
  }, { kind: 'character-changed', characterId: id });
}

export function setExpression(world: WorldState, id: string, expression: Expression): WorldState {
  const character = world.characters[id];
  if (!character || character.expression === expression) return world;
  return { ...world, characters: { ...world.characters, [id]: { ...character, expression } } };
}
