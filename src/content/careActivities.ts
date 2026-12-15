import type { Activity } from './activities';
import type { PropState, WorldItem, WorldState } from '../world/types';

export const CARE_BELL_ID = 'care-lobby-bell';
export const CARE_BED_ID = 'care-clinic-bed';
export const CARE_BOWL_ID = 'care-vet-bowl';

export const careActivities: readonly Activity[] = [
  {
    id: CARE_BELL_ID, kind: 'care-bell', name: 'Sino da recepção', shape: 'button', color: 0xf0c878,
    bounds: { x: 115, y: 175, width: 70, height: 55 },
  },
  {
    id: CARE_BED_ID, kind: 'clinic-bed', name: 'Cama de cuidados', shape: 'bed', color: 0xa7c8d4,
    bounds: { x: 400, y: 250, width: 170, height: 100 },
  },
  {
    id: CARE_BOWL_ID, kind: 'vet-bowl', name: 'Tigela do mascote', shape: 'pot', color: 0xd6a3b4,
    bounds: { x: 830, y: 290, width: 80, height: 55 },
  },
];

export function initialCareProps(): Record<string, PropState> {
  return {
    [CARE_BELL_ID]: { kind: 'care-bell', mode: 0 },
    [CARE_BED_ID]: { kind: 'clinic-bed' },
    [CARE_BOWL_ID]: { kind: 'vet-bowl', mode: 0 },
  };
}

function item(id: string, kind: string, roomId: string, surfaceId: string, x: number, y = 0): WorldItem {
  return { id, kind, placement: { kind: 'surface', building: 'care', roomId, surfaceId, x, y } };
}

export const careItems: readonly WorldItem[] = [
  item('care-bandage', 'bandage', 'clinic', 'care-tray', 60),
  item('care-pet-treat', 'pet-treat', 'vet', 'care-tray', 60),
  item('care-pet', 'mascot', 'vet', 'floor', 220, 80),
];

export function applyCareDrop(world: WorldState, itemId: string, propId: string): WorldState {
  const item = world.items[itemId];
  const prop = world.props[propId];
  if (!item || item.placement.kind === 'removed' || !prop) return world;

  if (propId === CARE_BED_ID && item.kind === 'bandage') {
    const patient = Object.values(world.characters).flatMap((character) => {
      if (character.placement.kind !== 'room' || character.placement.building !== 'care' || character.placement.roomId !== 'clinic') return [];
      const distance = Math.hypot(character.placement.x - 180, character.placement.y - 300);
      return [{ character, distance }];
    }).sort((first, second) => first.distance - second.distance || first.character.id.localeCompare(second.character.id))[0]?.character;
    if (!patient) return world;
    return {
      ...world,
      characters: { ...world.characters, [patient.id]: { ...patient, expression: 'smile' } },
      items: { ...world.items, [itemId]: { ...item, placement: { kind: 'removed' } } },
    };
  }

  if (propId === CARE_BOWL_ID && item.kind === 'pet-treat' && prop.mode !== 1) {
    const pet = world.items['care-pet'];
    if (pet?.kind !== 'mascot' || pet.placement.kind !== 'surface' || pet.placement.building !== 'care' || pet.placement.roomId !== 'vet') return world;
    return {
      ...world,
      items: { ...world.items, [itemId]: { ...item, placement: { kind: 'removed' } } },
      props: { ...world.props, [propId]: { ...prop, mode: 1 } },
    };
  }

  return world;
}
