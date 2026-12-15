import { describe, expect, it } from 'vitest';
import { elevatorTargets, homeBands, ROOM_HEIGHT, ROOM_WIDTH } from '../../src/game/camera';
import { cityPack } from '../../src/world/packs';

describe('shared home floor geometry', () => {
  it('locks three rooms per band and elevator destinations in both directions', () => {
    expect(homeBands.map(({ index, rooms }) => ({ index, rooms: rooms.map(({ id }) => id) }))).toEqual([
      { index: 0, rooms: ['living', 'kitchen', 'garden'] },
      { index: 1, rooms: ['bedroom_main', 'bedroom_kids', 'bathroom'] },
    ]);
    for (const band of homeBands) {
      expect(band.rooms.map(({ x }) => x)).toEqual([0, ROOM_WIDTH, ROOM_WIDTH * 2]);
      expect(band.rooms.every(({ width, height }) => width === ROOM_WIDTH && height === ROOM_HEIGHT)).toBe(true);
    }
    expect(elevatorTargets).toEqual([
      { propId: 'apartment-elevator', band: 0, x: 316, y: 116, width: 36, height: 86, destinationBand: 1, destinationRoomId: 'bedroom_main' },
      { propId: 'apartment-elevator', band: 1, x: 316, y: 116, width: 36, height: 86, destinationBand: 0, destinationRoomId: 'living' },
    ]);
    expect(cityPack.buildings[0].navigation?.elevatorPropId).toBe(elevatorTargets[0].propId);
  });
});
