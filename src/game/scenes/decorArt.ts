import type Phaser from 'phaser';
import { decorShapes, findDecor } from '../../content/decorCatalog';
import { activeApartmentRooms } from '../../decor/editor';
import { decorKey } from '../../world/packs';
import type { Furniture, RoomDecor, WorldState } from '../../world/types';
import type { Bounds, Point } from '../drop';
import { CREAM, INK, container, interior, line, oval, rect, surface, type SceneProp } from './layout';

type Graphics = Phaser.GameObjects.Graphics;

export function decorateInterior(g: Graphics, x: number, colors: [number, number, number], decor?: RoomDecor): void {
  const wall = findDecor(decor?.wallId);
  const floor = findDecor(decor?.floorId);
  interior(g, x, wall?.color ?? colors[0], floor?.detail ?? colors[1], floor?.color ?? colors[2]);
  if (!wall) return;
  if (wall.id.endsWith('stripe')) {
    for (let a = 16; a < 358; a += 30) rect(g, x + a, 14, 8, 283, wall.detail);
  } else if (wall.id.endsWith('tile')) {
    for (let a = 24; a < 360; a += 28) line(g, wall.detail, 1, { x: x + a, y: 15 }, { x: x + a, y: 298 });
    for (let y = 30; y < 298; y += 28) line(g, wall.detail, 1, { x, y }, { x: x + 360, y });
  } else if (wall.id.endsWith('dots') || wall.id === 'night-wall') {
    for (let a = 12; a < 359; a += 25) {
      for (let y = 28 + a % 13; y < 292; y += 27) oval(g, x + a, y, 4, 4, wall.detail);
    }
  }
}

function drawFurniture(g: Graphics, furniture: Furniture, point: Point, world: WorldState, id: string): void {
  const entry = findDecor(furniture.catalogId);
  if (!entry) return;
  const { shape, color, detail } = entry;
  const [w, h] = decorShapes[shape];
  const flip = furniture.mirrored ? -1 : 1;
  const x = point.x - w / 2;
  const y = point.y - h;
  const r = (a: number, b: number, width: number, height: number, fill: number, radius = 4) =>
    rect(g, x + (flip > 0 ? a : w - a - width), y + b, width, height, fill, radius, INK);
  const o = (a: number, b: number, width: number, height: number, fill: number, edge?: number) =>
    oval(g, x + (flip > 0 ? a : w - a), y + b, width, height, fill, edge);
  const active = (world.props[id]?.mode ?? 0) > 0;
  const open = world.props[id]?.open === true;
  if (shape !== 'poster') g.fillStyle(INK, 0.2).fillEllipse(point.x, point.y + 1, w, 11);
  switch (shape) {
    case 'sofa':
    case 'bed':
      r(7, h - 7, 8, 7, color, 2);
      r(w - 15, h - 7, 8, 7, color, 2);
      r(4, 5, shape === 'sofa' ? w - 8 : 18, h - 11, color, shape === 'sofa' ? 13 : 5);
      r(8, shape === 'sofa' ? 27 : 17, w - 16, h - (shape === 'sofa' ? 35 : 25), detail, 8);
      r(12, 15, 24, 16, CREAM, 6);
      if (shape === 'sofa') {
        r(0, 24, 14, 18, color, 7);
        r(w - 14, 24, 14, 18, color, 7);
      } else {
        r(36, 16, w - 44, h - 25, color, 6);
        o(56, 25, 7, 7, detail);
        o(81, 30, 7, 7, detail);
      }
      break;
    case 'chair':
    case 'table': {
      const top = shape === 'chair' ? 31 : 10;
      if (shape === 'chair') r(7, 3, w - 14, 35, color, 7);
      r(8, top, 8, h - top, color, 3);
      r(w - 16, top, 8, h - top, color, 3);
      r(0, top, w, 13, detail, 6);
      if (shape === 'chair') o(15, 16, 7, 7, CREAM);
      break;
    }
    case 'cupboard':
    case 'shelf':
      r(0, 0, w, h, color, 7);
      r(5, 5, w - 10, h - 11, shape === 'shelf' || open ? 0x806377 : detail, 5);
      if (shape === 'shelf' || open) {
        for (const b of [29, 53, 72]) r(5, b, w - 10, 4, detail, 1);
      } else {
        r(3, 3, w / 2 - 3, h - 7, detail);
        r(w / 2 + 2, 3, w / 2 - 6, h - 7, color);
        r(w / 2 - 9, 33, 6, 10, CREAM, 2);
        r(w / 2 + 9, 33, 6, 10, CREAM, 2);
      }
      break;
    case 'screen':
      r(w / 2 - 8, h - 9, 17, 9, color);
      r(0, 1, w, h - 8, color, 7);
      r(5, 5, w - 10, h - 18, active ? detail : 0x695068);
      o(w - 10, h - 12, 5, 4, CREAM);
      if (active) o(20, 16, 15, 10, CREAM);
      break;
    case 'speaker':
      r(1, 0, w - 2, h, color, 6);
      o(w / 2, 13, 13, 13, detail, INK);
      o(w / 2, 34, 23, 23, active ? 0xffd287 : detail, INK);
      o(w / 2, 34, 10, 10, color, INK);
      break;
    case 'lamp':
      if (active) g.fillStyle(0xffefa2, 0.42).fillCircle(point.x, y + 15, 33);
      r(w / 2 - 2, 15, 4, h - 18, color);
      r(9, h - 8, w - 18, 8, color, 3);
      r(3, 0, w - 6, 24, detail, 8);
      o(w / 2 - 6, 11, 7, 7, CREAM);
      break;
    case 'plant':
      o(w / 2 - 9, 21, 15, 23, detail, INK);
      o(w / 2 + 8, 18, 16, 29, detail, INK);
      o(w / 2 + 3, 10, 13, 21, 0x77a98c, INK);
      r(5, h - 21, w - 10, 21, color, 5);
      break;
    case 'poster':
      r(0, 0, w, h, CREAM, 5);
      r(5, 5, w - 10, h - 10, color);
      o(w / 2 - 3, h / 2, 16, 20, detail);
      o(w / 2 + 3, h / 2 - 3, 13, 15, color);
      o(w - 10, h - 17, 4, 4, CREAM);
      break;
    case 'toy':
      for (const a of [9, 33]) o(a, 8, 12, 13, detail, INK);
      o(w / 2, 22, 34, 23, color, INK);
      o(w / 2, 13, 26, 19, detail, INK);
      for (const a of [16, 25]) o(a, 13, 3, 4, INK);
      o(21, 18, 6, 3, color, INK);
      break;
    default:
      o(w / 2, h / 2, w, h, color, INK);
      o(w / 2 - 6, h / 2 - 2, w * 0.68, h * 0.68, detail);
      o(w / 2 + 9, h / 2 + 3, 6, 5, CREAM);
  }
}

export function roomFurniture(world: WorldState) {
  return activeApartmentRooms(world).flatMap((room) => Object.entries(world.decor[decorKey('apartment', room.id)]?.furniture ?? {}).flatMap(([id, furniture]) => {
    const entry = findDecor(furniture.catalogId);
    if (!entry) return [];
    const [width, height] = decorShapes[entry.shape];
    const point = { x: room.x + furniture.x, y: furniture.y };
    const bounds: Bounds = { x: point.x - width / 2, y: point.y - height, width, height };
    const interactive = ['cupboard', 'screen', 'lamp', 'speaker'].includes(entry.shape);
    const zone = entry.shape === 'cupboard' || entry.shape === 'shelf'
      ? container(id, bounds.x + 5, bounds.y + 6, width - 10, height - 10)
      : entry.shape === 'table'
        ? surface('apartment', room.id, id, bounds.x + 3, bounds.y + 10, width - 6, 12)
        : undefined;
    const prop: SceneProp = {
      id, name: entry.name, bounds,
      draw(g, current) { drawFurniture(g, furniture, point, current, id); },
    };
    return [{ id, furniture, room, entry, point, bounds, zone, prop, interactive }];
  })).sort((a, b) => a.point.y - b.point.y);
}
