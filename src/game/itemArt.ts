import type Phaser from 'phaser';
import { hexToPhaserColor, loadStyleTokens, strokeFor } from '../style/tokens';
import type { Point } from './drop';
import { CREAM, oval, rect } from './scenes/layout';

const propInk = hexToPhaserColor(loadStyleTokens().propInk);
const propEdge = 'prop' as const;

export function drawItem(g: Phaser.GameObjects.Graphics, kind: string, point: Point, scale: number, raised = false, shadow = true): void {
  const { x, y } = point;
  if (shadow) g.fillStyle(propInk, raised ? 0.29 : 0.16).fillEllipse(x + 1, y + (raised ? 8 : 1), 37 * scale, raised ? 11 : 7);
  type Edge = typeof propEdge | false | number;
  const r = (a: number, b: number, w: number, h: number, color: number, radius: number, edge: Edge = propEdge) =>
    rect(g, x + a * scale, y + b * scale, w * scale, h * scale, color, radius * scale, edge === false ? undefined : edge, scale);
  const o = (a: number, b: number, w: number, h: number, color: number, edge: Edge = propEdge) =>
    oval(g, x + a * scale, y + b * scale, w * scale, h * scale, color, edge === false ? undefined : edge, scale);
  const propWidth = strokeFor('prop', scale).width;
  switch (kind) {
    case 'bread':
      r(-19, -32, 38, 32, 0xd4915a, 9);
      r(-16, -30, 32, 27, 0xffd98a, 8);
      o(0, -31, 38, 14, 0xd4915a);
      o(0, -30, 32, 11, 0xffd98a, false);
      o(-7, -17, 3, 3, 0xc17a45, false);
      o(5, -22, 4, 3, 0xc17a45, false);
      o(8, -11, 3, 3, 0xc17a45, false);
      break;
    case 'cheese':
      g.fillStyle(0xffda82).fillTriangle(x - 20 * scale, y - 12 * scale, x + 20 * scale, y - 20 * scale, x - 9 * scale, y - 33 * scale);
      g.lineStyle(propWidth, propInk).strokeTriangle(x - 20 * scale, y - 12 * scale, x + 20 * scale, y - 20 * scale, x - 9 * scale, y - 33 * scale);
      r(-20, -15, 40, 15, 0xf4b85b, 4);
      o(-12, -8, 7, 5, 0xdc9756, false);
      o(5, -8, 10, 6, 0xdc9756, false);
      o(-8, -22, 9, 4, 0xe2aa60, false);
      break;
    case 'apple':
      o(-1, -29, 17, 8, 0x5a8f62);
      o(0, -14, 31, 28, 0xe07078);
      o(-7, -19, 6, 7, 0xf7b2a6, false);
      break;
    case 'backpack':
      r(-7, -38, 14, 14, 0x9b6faa, 5);
      r(-17, -33, 34, 33, 0x6b3fa0, 10);
      r(-13, -17, 26, 14, 0xb88fc8, 4);
      r(-3, -16, 6, 5, 0xffd990, 2);
      break;
    case 'cap':
      r(-22, -20, 44, 20, 0x5a8f6e, 7);
      r(-21, -7, 52, 7, 0x7cb89a, 4);
      o(-2, -13, 7, 6, 0xffe39c, false);
      break;
    case 'beret':
      o(-1, -9, 54, 19, 0x8b4a6b);
      r(-4, -23, 8, 8, 0x8b4a6b, 3);
      break;
    case 'token':
      o(0, -8, 17, 17, 0xffd78b);
      o(0, -8, 9, 9, 0xffebaf, 0xd39066);
      break;
    case 'egg':
      o(0, -17, 26, 34, 0xfce4bd);
      o(-5, -20, 6, 9, CREAM, false);
      break;
    case 'hot-sandwich':
    case 'complete-sandwich':
      r(-20, -11, 40, 10, 0xc68255, 4);
      r(-20, -14, 40, 6, 0xf7bb58, 3);
      if (kind === 'complete-sandwich') {
        r(-19, -21, 38, 6, CREAM, 4);
        o(8, -18, 12, 5, 0xec9c4d, false);
      }
      r(-20, kind === 'complete-sandwich' ? -32 : -26, 40, 12, 0xe6ad70, 6);
      for (const mark of [-9, 0, 9]) {
        r(mark - 1, kind === 'complete-sandwich' ? -29 : -23, 2, 6, 0xb77d57, 1, false);
      }
      break;
    case 'fried-egg':
      o(-7, -9, 27, 18, CREAM);
      o(5, -11, 29, 22, CREAM);
      o(4, -10, 16, 13, 0xf5ad53);
      o(2, -13, 6, 4, 0xffd982, false);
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
      o(10, -16, 20, 18, 0x8b6faa);
      o(12, -16, 8, 8, CREAM);
      r(-13, -27, 26, 27, 0x9b7fbf, 6);
      o(0, -27, 26, 7, 0xc9b0dc);
      o(0, -14, 9, 7, 0xf9def0, false);
      break;
    default:
      r(-17, -30, 34, 30, 0xe9b695, 7);
      r(-10, -22, 20, 10, CREAM, 3, false);
  }
}