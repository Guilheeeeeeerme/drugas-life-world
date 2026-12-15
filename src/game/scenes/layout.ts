import type Phaser from 'phaser';
import { hexToPhaserColor, loadStyleTokens, paletteColor, strokeFor, type StrokeRole } from '../../style/tokens';
import type { BuildingId, WorldState } from '../../world/types';
import type { DropZone, Bounds, Point } from '../drop';

const styleTokens = loadStyleTokens();

export type { StrokeRole };
export type EdgeStroke = number | StrokeRole;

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
  reactionItemId?: string;
  visible?(world: WorldState): boolean;
  animated?(world: WorldState): boolean;
  dropItem?(world: WorldState, itemId: string): WorldState;
  draw(g: Phaser.GameObjects.Graphics, world: WorldState, time: number): void;
}

export interface SceneLayout {
  rooms: Room[];
  zones: DropZone[];
  props: SceneProp[];
  bands?: readonly SceneLayout[];
  draw(g: Phaser.GameObjects.Graphics, world: WorldState): void;
}

export const INK = hexToPhaserColor(styleTokens.figureInk);
export const CREAM = hexToPhaserColor(paletteColor('cream'));

function resolveStroke(edge: EdgeStroke | undefined, scale: number): { color?: number; width: number } {
  if (edge === undefined) return { width: 0 };
  if (typeof edge === 'number') return { color: edge, width: styleTokens.figureStroke * scale };
  const s = strokeFor(edge, scale);
  return { color: hexToPhaserColor(s.ink), width: s.width };
}

export function rect(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
  r = 0,
  edge?: EdgeStroke,
  scale = 1,
): void {
  g.fillStyle(color).fillRoundedRect(x, y, w, h, r);
  const stroke = resolveStroke(edge, scale);
  if (stroke.color !== undefined) g.lineStyle(stroke.width, stroke.color).strokeRoundedRect(x, y, w, h, r);
}

export function oval(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
  edge?: EdgeStroke,
  scale = 1,
): void {
  g.fillStyle(color).fillEllipse(x, y, w, h);
  const stroke = resolveStroke(edge, scale);
  if (stroke.color !== undefined) g.lineStyle(stroke.width, stroke.color).strokeEllipse(x, y, w, h);
}

export function line(
  g: Phaser.GameObjects.Graphics,
  color: number | StrokeRole,
  width: number,
  ...points: Point[]
): void {
  if (typeof color === 'string') {
    const s = strokeFor(color);
    g.lineStyle(width || s.width, hexToPhaserColor(s.ink)).strokePoints(points);
    return;
  }
  g.lineStyle(width, color).strokePoints(points);
}

export function surface(building: BuildingId, roomId: string, surfaceId: string, x: number, y: number, width: number, height: number): DropZone {
  return { kind: 'surface', building, roomId, surfaceId, x, y, width, height };
}

export function container(containerId: string, x: number, y: number, width: number, height: number): DropZone {
  return { kind: 'container', containerId, x, y, width, height };
}

export function interior(g: Phaser.GameObjects.Graphics, x: number, wall: number, trim: number, floor: number): void {
  const trimInk = hexToPhaserColor(styleTokens.archInk);
  rect(g, x, 0, 360, 500, wall, 0, 'arch');
  rect(g, x, 0, 360, 14, trim, 0, 'arch');
  rect(g, x, 304, 360, 196, floor, 0, 'arch');
  rect(g, x, 298, 360, 12, trim, 0, 'arch');
  for (let row = 1; row < 6; row++) {
    const y = 307 + 8 * row + 4 * row * row;
    line(g, trim, 1, { x, y }, { x: x + 360, y });
  }
  for (let column = -2; column < 5; column++) {
    line(g, trimInk, 1, { x: x + column * 52 + 48, y: 310 }, { x: x + column * 106 - 10, y: 500 });
  }
}

export function windowArt(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number, height: number, night = false): void {
  const trim = hexToPhaserColor(styleTokens.archInk);
  const sky = hexToPhaserColor(night ? paletteColor('dusk') : paletteColor('windowSky'));
  const glow = hexToPhaserColor(paletteColor('windowGlow'));
  const highlight = hexToPhaserColor(paletteColor('highlight'));
  rect(g, x + 3, y + 4, width, height, hexToPhaserColor(paletteColor('woodLight')), 9, 'arch');
  rect(g, x, y, width, height, CREAM, 11, 'arch');
  rect(g, x + 6, y + 7, width - 12, height - 14, sky, 7);
  oval(g, x + width * 0.7, y + 24, 21, 21, glow);
  if (night) {
    oval(g, x + width * 0.73, y + 20, 17, 17, sky);
    for (const [a, b] of [[0.26, 0.32], [0.33, 0.68], [0.69, 0.72]] as const) oval(g, x + a * width, y + b * height, 4, 4, CREAM);
  } else {
    oval(g, x + width * 0.38, y + 37, 27, 9, highlight);
    oval(g, x + width * 0.28, y + 35, 15, 12, highlight);
  }
  rect(g, x + width / 2 - 2, y + 6, 4, height - 10, CREAM, 0, 'arch');
  rect(g, x + 5, y + height / 2, width - 10, 4, CREAM, 0, 'arch');
  rect(g, x - 4, y + height - 4, width + 8, 8, glow, 3, trim);
}

export function plant(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  const leaf = hexToPhaserColor(paletteColor('emerald'));
  const leafLight = hexToPhaserColor(paletteColor('mint'));
  oval(g, x, y - 42, 18, 35, leaf, 'prop');
  oval(g, x - 10, y - 30, 18, 23, leafLight, 'prop');
  oval(g, x + 11, y - 32, 20, 25, leafLight, 'prop');
  rect(g, x - 12, y - 23, 24, 23, hexToPhaserColor(paletteColor('rose')), 5, 'prop');
  rect(g, x - 15, y - 25, 30, 6, hexToPhaserColor(paletteColor('windowGlow')), 3, 'prop');
}