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
    default:
      r(-17, -30, 34, 30, 0xe9b695, 7, INK);
      r(-10, -22, 20, 10, CREAM, 3);
  }
}
