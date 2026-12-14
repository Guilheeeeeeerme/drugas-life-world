export const ROOM_WIDTH = 360;
export const ROOM_HEIGHT = 500;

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
