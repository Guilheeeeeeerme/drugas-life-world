import { salonClothes, salonDyes, salonTools } from '../content/avatarCatalog';
import type Phaser from 'phaser';
import type { Point } from './drop';
import { CREAM, INK, oval, rect } from './scenes/layout';

export function drawItem(g: Phaser.GameObjects.Graphics, kind: string, point: Point, scale: number, raised = false, shadow = true): void {
  const { x, y } = point;
  if (shadow) g.fillStyle(INK, raised ? 0.29 : 0.16).fillEllipse(x + 1, y + (raised ? 8 : 1), 37 * scale, raised ? 11 : 7);
  const r = (a: number, b: number, w: number, h: number, color: number, radius: number, edge?: number) =>
    rect(g, x + a * scale, y + b * scale, w * scale, h * scale, color, radius * scale, edge);
  const o = (a: number, b: number, w: number, h: number, color: number, edge?: number) =>
    oval(g, x + a * scale, y + b * scale, w * scale, h * scale, color, edge);
  const dye = kind.startsWith('dye-') ? salonDyes.find(({ id }) => id === kind.slice(4)) : undefined;
  const tool = salonTools.find(({ id }) => id === kind);
  const garment = salonClothes.find(({ id }) => id === kind);
  if (dye) {
    r(-11, -29, 22, 29, Number.parseInt(dye.value, 16), 6, INK);
    r(-6, -37, 12, 9, CREAM, 2, INK);
    o(0, -15, 9, 13, CREAM, INK);
    return;
  }
  if (tool) {
    const trace = (color: number, width: number, points: number[][]) =>
      g.lineStyle(width * scale, color).strokePoints(points.map(([a, b]) => ({ x: x + a * scale, y: y + b * scale })));
    switch (tool.id) {
      case 'scissors':
        trace(INK, 4, [[-7, -13], [0, -23], [12, -35]]);
        trace(INK, 4, [[7, -13], [0, -23], [-12, -35]]);
        o(-7, -9, 13, 15, tool.color, INK);
        o(7, -9, 13, 15, tool.color, INK);
        o(-7, -9, 5, 6, CREAM);
        o(7, -9, 5, 6, CREAM);
        break;
      case 'comb':
        for (let tooth = -13; tooth <= 13; tooth += 5) r(tooth, -20, 2, 17, INK, 1);
        r(-17, -25, 34, 10, tool.color, 3, INK);
        break;
      case 'shine':
        r(-10, -28, 20, 28, tool.color, 5, INK);
        r(-7, -35, 14, 8, 0xcca0c1, 2, INK);
        trace(CREAM, 2, [[-5, -15], [5, -15]]);
        trace(CREAM, 2, [[0, -20], [0, -10]]);
        break;
      case 'facial':
        o(0, -14, 32, 26, tool.color, INK);
        o(-7, -16, 7, 5, CREAM, INK);
        o(7, -16, 7, 5, CREAM, INK);
        o(0, -7, 7, 3, CREAM, INK);
        break;
    }
    return;
  }
  if (garment) {
    const color = garment.color;
    switch (garment.slot) {
      case 'torso': {
        const dress = garment.id.endsWith('dress') || garment.id.endsWith('cape');
        r(-19, -22, 13, 15, color, 3, INK);
        r(6, -22, 13, 15, color, 3, INK);
        r(dress ? -16 : -12, -24, dress ? 32 : 24, 24, color, 5, INK);
        o(0, -22, 11, 5, CREAM, INK);
        o(0, -10, 5, 5, CREAM);
        if (dress) for (const side of [-1, 1]) o(side * 9, -6, 4, 4, CREAM);
        break;
      }
      case 'head':
        if (garment.id.endsWith('hat')) {
          r(-16, -24, 32, 20, color, 8, INK);
          o(0, -6, 43, 10, color, INK);
        } else if (garment.id.endsWith('bow')) {
          o(-9, -10, 17, 11, color, INK);
          o(9, -10, 17, 11, color, INK);
          o(0, -10, 8, 11, CREAM, INK);
        } else {
          r(-17, -9, 34, 9, color, 5, INK);
          for (const crown of [-11, 0, 11]) {
            const top = crown === 0 ? -22 : -16;
            g.fillStyle(color).fillTriangle(x + (crown - 6) * scale, y - 7 * scale,
              x + crown * scale, y + top * scale, x + (crown + 6) * scale, y - 7 * scale);
            o(crown, top + 1, 4, 4, CREAM);
          }
        }
        break;
      case 'face':
        if (garment.id.endsWith('mask')) r(-18, -16, 36, 15, color, 7, INK);
        else r(-9, -12, 18, 4, color, 2, INK);
        o(-9, -10, 12, 9, CREAM, INK);
        o(9, -10, 12, 9, CREAM, INK);
        break;
      case 'feet':
        for (const side of [-1, 1]) {
          if (garment.id.endsWith('boots')) r(side * 10 - 7, -17, 14, 16, color, 4, INK);
          o(side * 10, -5, 18, 10, color, INK);
          o(side * 10, -7, 5, 3, CREAM);
        }
        break;
    }
    return;
  }
  switch (kind) {
    case 'bread':
      r(-19, -32, 38, 32, 0xc78a63, 9, INK);
      r(-16, -30, 32, 27, 0xf7d394, 8);
      o(0, -31, 38, 14, 0xc78a63, INK);
      o(0, -30, 32, 11, 0xf7d394);
      o(-7, -17, 3, 3, 0xdca471);
      o(5, -22, 4, 3, 0xdca471);
      o(8, -11, 3, 3, 0xdca471);
      break;
    case 'cheese':
      g.fillStyle(0xffda82).fillTriangle(x - 20 * scale, y - 12 * scale, x + 20 * scale, y - 20 * scale, x - 9 * scale, y - 33 * scale);
      g.lineStyle(2, INK).strokeTriangle(x - 20 * scale, y - 12 * scale, x + 20 * scale, y - 20 * scale, x - 9 * scale, y - 33 * scale);
      r(-20, -15, 40, 15, 0xf4b85b, 4, INK);
      o(-12, -8, 7, 5, 0xdc9756);
      o(5, -8, 10, 6, 0xdc9756);
      o(-8, -22, 9, 4, 0xe2aa60);
      break;
    case 'apple':
      o(-1, -29, 17, 8, 0x7aa67e, INK);
      o(0, -14, 31, 28, 0xe98586, INK);
      o(-7, -19, 6, 7, 0xf7b2a6);
      break;
    case 'backpack':
      r(-7, -38, 14, 14, 0xbb89b2, 5, INK);
      r(-17, -33, 34, 33, 0x976eaa, 10, INK);
      r(-13, -17, 26, 14, 0xc19bc3, 4, INK);
      r(-3, -16, 6, 5, 0xffd990, 2, INK);
      break;
    case 'cap':
      r(-22, -20, 44, 20, 0x8eb698, 7, INK);
      r(-21, -7, 52, 7, 0xa5c99b, 4, INK);
      o(-2, -13, 7, 6, 0xffe39c);
      break;
    case 'beret':
      o(-1, -9, 54, 19, 0xbe7393, INK);
      r(-4, -23, 8, 8, 0xbe7393, 3, INK);
      break;
    case 'token':
      o(0, -8, 17, 17, 0xffd78b, INK);
      o(0, -8, 9, 9, 0xffebaf, 0xd39066);
      break;
    case 'egg':
      o(0, -17, 26, 34, 0xfce4bd, INK);
      o(-5, -20, 6, 9, CREAM);
      break;
    case 'hot-sandwich':
    case 'complete-sandwich':
      r(-20, -11, 40, 10, 0xc68255, 4, INK);
      r(-20, -14, 40, 6, 0xf7bb58, 3, INK);
      if (kind === 'complete-sandwich') {
        r(-19, -21, 38, 6, CREAM, 4, INK);
        o(8, -18, 12, 5, 0xec9c4d);
      }
      r(-20, kind === 'complete-sandwich' ? -32 : -26, 40, 12, 0xe6ad70, 6, INK);
      for (const mark of [-9, 0, 9]) {
        r(mark - 1, kind === 'complete-sandwich' ? -29 : -23, 2, 6, 0xb77d57, 1);
      }
      break;
    case 'fried-egg':
      o(-7, -9, 27, 18, CREAM, INK);
      o(5, -11, 29, 22, CREAM, INK);
      o(4, -10, 16, 13, 0xf5ad53, INK);
      o(2, -13, 6, 4, 0xffd982);
      break;
    case 'eggshell':
      g.fillStyle(0xf6d8b5).fillPoints([
        { x: x - 11 * scale, y: y - 14 * scale },
        { x: x - 4 * scale, y: y - 9 * scale },
        { x, y: y - 15 * scale },
        { x: x + 5 * scale, y: y - 10 * scale },
        { x: x + 11 * scale, y: y - 14 * scale },
        { x: x + 7 * scale, y },
        { x: x - 8 * scale, y },
      ], true);
      break;
    case 'mug':
      o(10, -16, 20, 18, 0xbaa1d2, INK);
      o(12, -16, 8, 8, CREAM, INK);
      r(-13, -27, 26, 27, 0xc6abd8, 6, INK);
      o(0, -27, 26, 7, 0xe5cce4, INK);
      o(0, -14, 9, 7, 0xf9def0);
      break;
    case 'handheld-console':
      r(-24, -25, 48, 24, 0x9d86bb, 7, INK);
      r(-12, -21, 25, 16, 0x5b526b, 3, INK);
      r(-9, -18, 19, 10, 0xbdd6a8, 2);
      r(-20, -14, 7, 3, CREAM, 1);
      r(-18, -16, 3, 7, CREAM, 1);
      o(18, -16, 5, 5, 0xffcf90);
      o(17, -9, 5, 5, 0xe88d9f);
      break;
    case 'plush':
      o(-12, -29, 12, 13, 0xdca5a1, INK);
      o(12, -29, 12, 13, 0xdca5a1, INK);
      o(0, -11, 24, 22, 0xdca5a1, INK);
      o(-10, -6, 10, 10, 0xf0bdb3, INK);
      o(10, -6, 10, 10, 0xf0bdb3, INK);
      o(0, -22, 29, 19, 0xe8b0a7, INK);
      o(-5, -23, 3, 4, INK);
      o(5, -23, 3, 4, INK);
      o(0, -18, 8, 5, CREAM);
      o(0, -19, 4, 3, INK);
      break;
    case 'crown': {
      const points = [[-19, -23], [-8, -15], [0, -28], [8, -15], [19, -23], [15, -1], [-15, -1], [-19, -23]]
        .map(([a, b]) => ({ x: x + a * scale, y: y + b * scale }));
      g.fillStyle(0xfac66e).fillPoints(points, true);
      g.lineStyle(2, INK).strokePoints(points);
      o(0, -10, 7, 9, 0xe28da6, INK);
      o(-10, -7, 4, 4, CREAM);
      o(10, -7, 4, 4, CREAM);
      break;
    }
    case 'toy-camera':
      r(6, -35, 12, 11, 0xf5ddb1, 3, INK);
      r(-21, -24, 42, 23, 0x80b4ad, 5, INK);
      r(-15, -28, 8, 6, 0xf3b0a1, 2, INK);
      o(2, -12, 21, 19, 0x9c8db7, INK);
      o(2, -12, 12, 10, 0x676282, INK);
      o(2, -14, 5, 4, CREAM);
      break;
    case 'toy-scooter':
      o(-16, -5, 12, 11, 0x77677f, INK);
      o(19, -5, 12, 11, 0x77677f, INK);
      r(-20, -12, 41, 5, 0xe59193, 2, INK);
      g.lineStyle(4 * scale, INK).lineBetween(x + 18 * scale, y - 10 * scale, x + 10 * scale, y - 35 * scale);
      r(3, -37, 17, 5, 0xe59193, 2, INK);
      break;
    case 'dino-costume':
      o(-14, -8, 18, 11, 0x8fb781, INK);
      r(-13, -20, 26, 20, 0x8fb781, 5, INK);
      o(0, -10, 12, 16, 0xf0e5a6, INK);
      r(-13, -33, 27, 14, 0x9bc892, 6, INK);
      o(-5, -27, 4, 5, INK);
      o(6, -27, 4, 5, INK);
      break;
    case 'mascot':
      o(8, -33, 6, 10, 0xe5a1bd, INK);
      o(-9, -30, 6, 10, 0xe5a1bd, INK);
      o(0, -15, 34, 31, 0xcaa4de, INK);
      o(-5, -19, 5, 6, INK);
      o(7, -19, 5, 6, INK);
      o(1, -9, 10, 7, 0xffca8f, INK);
      o(-11, -6, 6, 7, 0xf8bad4);
      o(12, -6, 6, 7, 0xf8bad4);
      break;
    default:
      r(-17, -30, 34, 30, 0xe9b695, 7, INK);
      r(-10, -22, 20, 10, CREAM, 3);
  }
}
