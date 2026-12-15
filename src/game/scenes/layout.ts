import type Phaser from 'phaser';
import type { BuildingId, WorldState } from '../../world/types';
import type { DropZone, Bounds, Point } from '../drop';

export interface Room {
  id: string;
  name: string;
  icon?: string;
  x: number;
}

export interface SceneProp {
  id: string;
  name: string;
  bounds: Bounds;
  handle?: Bounds;
  openHandle?: Bounds;
  prioritizeHandle?: boolean;
  visible?(world: WorldState): boolean;
  animated?(world: WorldState): boolean;
  dropItem?(world: WorldState, itemId: string): WorldState;
  draw(g: Phaser.GameObjects.Graphics, world: WorldState, time: number): void;
}

export interface SceneLayout {
  rooms: Room[];
  zones: DropZone[];
  props: SceneProp[];
  draw(g: Phaser.GameObjects.Graphics, world: WorldState): void;
}

export const INK = 0x53374d;
export const CREAM = 0xfff6df;

export function rect(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, r = 0, edge?: number): void {
  g.fillStyle(color).fillRoundedRect(x, y, w, h, r);
  if (edge !== undefined) g.lineStyle(2, edge).strokeRoundedRect(x, y, w, h, r);
}

export function oval(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, edge?: number): void {
  g.fillStyle(color).fillEllipse(x, y, w, h);
  if (edge !== undefined) g.lineStyle(2, edge).strokeEllipse(x, y, w, h);
}

export function line(g: Phaser.GameObjects.Graphics, color: number, width: number, ...points: Point[]): void {
  g.lineStyle(width, color).strokePoints(points);
}

export function surface(building: BuildingId, roomId: string, surfaceId: string, x: number, y: number, width: number, height: number): DropZone {
  return { kind: 'surface', building, roomId, surfaceId, x, y, width, height };
}

export function container(containerId: string, x: number, y: number, width: number, height: number): DropZone {
  return { kind: 'container', containerId, x, y, width, height };
}

export function interior(g: Phaser.GameObjects.Graphics, x: number, wall: number, trim: number, floor: number): void {
  rect(g, x, 0, 360, 500, wall);
  rect(g, x, 0, 360, 14, trim);
  rect(g, x, 304, 360, 196, floor);
  rect(g, x, 298, 360, 12, trim);
  for (let row = 1; row < 6; row++) {
    const y = 307 + 8 * row + 4 * row * row;
    line(g, trim, 1, { x, y }, { x: x + 360, y });
  }
  for (let column = -2; column < 5; column++) {
    line(g, trim, 1, { x: x + column * 52 + 48, y: 310 }, { x: x + column * 106 - 10, y: 500 });
  }
}

export function windowArt(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number, height: number, night = false): void {
  rect(g, x + 3, y + 4, width, height, 0xaa8e91, 9);
  rect(g, x, y, width, height, CREAM, 11, INK);
  rect(g, x + 6, y + 7, width - 12, height - 14, night ? 0x686994 : 0xc2dfdd, 7);
  oval(g, x + width * 0.7, y + 24, 21, 21, 0xffe0a3);
  if (night) {
    oval(g, x + width * 0.73, y + 20, 17, 17, 0x686994);
    for (const [a, b] of [[0.26, 0.32], [0.33, 0.68], [0.69, 0.72]]) oval(g, x + a * width, y + b * height, 4, 4, CREAM);
  } else {
    oval(g, x + width * 0.38, y + 37, 27, 9, 0xfff5e7);
    oval(g, x + width * 0.28, y + 35, 15, 12, 0xfff5e7);
  }
  rect(g, x + width / 2 - 2, y + 6, 4, height - 10, CREAM);
  rect(g, x + 5, y + height / 2, width - 10, 4, CREAM);
  rect(g, x - 4, y + height - 4, width + 8, 8, 0xffe9c5, 3, INK);
}

export function plant(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  oval(g, x, y - 42, 18, 35, 0x6a9e7f, INK);
  oval(g, x - 10, y - 30, 18, 23, 0x8fbd8f, INK);
  oval(g, x + 11, y - 32, 20, 25, 0x97c7a3, INK);
  rect(g, x - 12, y - 23, 24, 23, 0xefab96, 5, INK);
  rect(g, x - 15, y - 25, 30, 6, 0xffc1a7, 3, INK);
}
