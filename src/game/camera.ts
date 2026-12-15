import geometryJson from '../../shared/geometry.json' with { type: 'json' };

export const geometry = geometryJson;
export const ROOM_WIDTH = geometry.sceneWidth;
export const ROOM_HEIGHT = geometry.sceneHeight;
export const homeBands = geometry.buildings.apartment.bands;
export const elevatorTargets = geometry.buildings.apartment.elevator;

export interface SceneViewport {
  scale: number;
  offsetX: number;
  offsetY: number;
  maxScroll: number;
}

export function sceneViewport(width: number, height: number, worldWidth: number): SceneViewport {
  const scale = Math.min(width / ROOM_WIDTH, height / ROOM_HEIGHT);
  return {
    scale,
    offsetX: Math.max(0, (width - worldWidth * scale) / 2),
    offsetY: (height - ROOM_HEIGHT * scale) / 2,
    maxScroll: Math.max(0, worldWidth - width / scale),
  };
}
