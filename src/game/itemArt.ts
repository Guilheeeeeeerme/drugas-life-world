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
  const trace = (color: number, width: number, points: number[][]) =>
    g.lineStyle(width * scale, color).strokePoints(points.map(([a, b]) => ({ x: x + a * scale, y: y + b * scale })));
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
    case 'tomato':
    case 'apple':
      o(-1, -29, 17, 8, 0x7aa67e, INK);
      o(0, -14, kind === 'tomato' ? 37 : 31, 28, kind === 'tomato' ? 0xe8766f : 0xe98586, INK);
      o(-7, -19, 6, 7, 0xf7b2a6);
      break;
    case 'strawberry':
      o(0, -25, 20, 9, 0x8bb78a, INK);
      o(0, -13, 28, 25, 0xe98291, INK);
      for (const [a, b] of [[-7, -17], [6, -18], [0, -8], [8, -10]]) o(a, b, 3, 3, CREAM);
      break;
    case 'banana':
    case 'banana-peel':
      trace(INK, 13, [[-17, -23], [-14, -13], [-4, -7], [7, -8], [16, -14]]);
      trace(kind === 'banana' ? 0xf6cd70 : 0xcfad67, 10, [[-17, -23], [-14, -13], [-4, -7], [7, -8], [16, -14]]);
      break;
    case 'pasta':
    case 'flour':
    case 'milk':
    case 'soap': {
      const colors = { pasta: 0xe2a65d, flour: 0xc19ccb, milk: 0x91b9d8, soap: 0x92bf9d };
      r(-13, -31, 26, 31, colors[kind], 4, INK);
      r(-8, -23, 16, 15, CREAM, 3, INK);
      r(-9, -34, 18, 5, kind === 'milk' ? CREAM : colors[kind], 2, INK);
      if (kind === 'pasta') for (const v of [-4, 0, 4]) r(v, -21, 2, 10, 0xe5aa62, 1);
      else o(0, -16, 8, 9, colors[kind]);
      break;
    }
    case 'meat':
      o(1, -13, 36, 25, 0xd98f8e, INK);
      o(-5, -13, 15, 11, 0xf7b7b5, INK);
      o(3, -15, 7, 5, CREAM);
      break;
    case 'sausage':
      trace(INK, 13, [[-17, -18], [-9, -13], [2, -11], [12, -15], [17, -20]]);
      trace(0xc57d70, 10, [[-17, -18], [-9, -13], [2, -11], [12, -15], [17, -20]]);
      break;
    case 'hamburger':
    case 'hot-dog':
      r(-21, -12, 42, 11, 0xe1a369, 6, INK);
      r(-20, -18, 40, 10, 0xbc7966, 5, INK);
      r(-20, kind === 'hamburger' ? -31 : -22, 40, 13, 0xf4c38b, 7, INK);
      for (const a of [-10, 0, 9]) o(a, kind === 'hamburger' ? -25 : -16, 4, 3, CREAM);
      break;
    case 'cooked-pasta':
      o(0, -9, 43, 17, CREAM, INK);
      o(0, -13, 31, 17, 0xf3be68, INK);
      for (const a of [-8, 0, 9]) o(a, -14, 6, 6, 0xe18771);
      break;
    case 'pizza':
    case 'pizza-slice':
      if (kind === 'pizza') {
        o(0, -13, 42, 25, 0xe7a569, INK);
        o(0, -14, 33, 19, 0xf9d77d);
      } else {
        trace(INK, 3, [[-18, -22], [17, -25], [1, 0], [-18, -22]]);
        g.fillStyle(0xe7a569).fillTriangle(x - 18 * scale, y - 22 * scale, x + 17 * scale, y - 25 * scale, x + scale, y);
        g.fillStyle(0xf9d77d).fillTriangle(x - 12 * scale, y - 19 * scale, x + 11 * scale, y - 20 * scale, x + scale, y - 5 * scale);
      }
      for (const [a, b] of [[-7, -17], [7, -17], [1, -11]]) o(a, b, 6, 5, 0xdc856e);
      break;
    case 'gold-cake':
      r(-19, -22, 38, 20, 0xf0bd6c, 5, INK);
      r(-18, -12, 36, 5, 0xffeaad, 2);
      o(0, -23, 38, 13, 0xffdf82, INK);
      for (const a of [-10, 0, 10]) o(a, -25, 6, 9, 0xfff6d0, INK);
      break;
    case 'decorated-cake':
    case 'strawberry-cake':
      r(-19, -22, 38, 20, kind === 'strawberry-cake' ? 0xe99caa : 0xe3af82, 5, INK);
      r(-18, -12, 36, 5, CREAM, 2);
      o(0, -23, 38, 13, 0xffd6dd, INK);
      for (const a of [-10, 0, 10]) o(a, -25, 6, 9, 0xe68393, INK);
      break;
    case 'clothes':
    case 'clean-clothes':
      r(-19, -25, 12, 15, 0xa2bad9, 3, INK);
      r(7, -25, 12, 15, 0xa2bad9, 3, INK);
      r(-11, -26, 22, 25, kind === 'clean-clothes' ? 0xd1e3f1 : 0x9faed2, 4, INK);
      o(0, -23, 10, 5, CREAM, INK);
      if (kind === 'clean-clothes') {
        trace(0xffd073, 2, [[13, -10], [13, -1]]);
        trace(0xffd073, 2, [[8, -5], [18, -5]]);
      }
      break;
    case 'cart':
      r(-28, -30, 56, 24, 0xc6a1cf, 6, INK);
      r(-22, -26, 44, 11, 0xf3d5eb, 3, INK);
      for (const a of [-17, 17]) o(a, -4, 10, 9, 0x67536e, INK);
      trace(INK, 3, [[-25, -29], [-29, -38], [-37, -38]]);
      break;
    case 'cardboard-box':
      r(-24, -31, 48, 18, 0x986549, 3, INK);
      r(-29, -34, 13, 17, 0xebbb83, 2, INK);
      r(16, -34, 13, 17, 0xebbb83, 2, INK);
      r(-26, -18, 52, 18, 0xce975f, 3, INK);
      r(-4, -17, 8, 10, 0xf0ce98, 1);
      trace(0x9a6947, 1, [[13, -6], [20, -6]]);
      break;
    case 'play-money':
      r(-19, -19, 38, 17, 0x9ccda6, 3, INK);
      o(0, -10, 13, 12, 0xd9ecd3, INK);
      break;
    case 'guitar':
      o(-8, -15, 24, 26, 0xdb9b71, INK);
      o(-8, -15, 8, 8, 0x725163, INK);
      trace(INK, 7, [[-6, -15], [13, -38]]);
      trace(0xf8d39a, 3, [[-7, -10], [13, -38]]);
      r(8, -40, 12, 6, 0xdb9b71, 3, INK);
      break;
    case 'hair-dryer':
      r(-19, -30, 34, 15, 0xdd9bb4, 7, INK);
      r(-9, -16, 10, 15, 0xbc83b2, 3, INK);
      r(12, -30, 9, 15, 0x9e83ac, 3, INK);
      trace(INK, 2, [[-4, -1], [-8, 3], [-15, 3]]);
      break;
    case 'game-controller':
      r(-22, -23, 44, 22, 0x9e93ca, 9, INK);
      r(-17, -17, 12, 4, CREAM, 2);
      r(-13, -21, 4, 12, CREAM, 2);
      o(10, -16, 6, 6, 0xffd78d);
      o(16, -11, 6, 6, 0xdf8bac);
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
    case 'foamy-coffee':
    case 'hot-chocolate':
    case 'smoothie':
      o(10, -16, 20, 18, 0xbaa1d2, INK);
      o(12, -16, 8, 8, CREAM, INK);
      r(-13, -27, 26, 27, 0xc6abd8, 6, INK);
      o(0, -27, 26, 7, kind === 'foamy-coffee' ? CREAM : kind === 'hot-chocolate' ? 0x936464 : kind === 'smoothie' ? 0xf1abac : 0xe5cce4, INK);
      o(0, -14, 9, 7, 0xf9def0);
      if (kind === 'smoothie') trace(INK, 2, [[7, -26], [11, -38]]);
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
    case 'gold-key':
      r(-2, -18, 22, 7, 0xffcd6d, 2, INK);
      r(12, -14, 6, 7, 0xffcd6d, 2, INK);
      o(-10, -15, 18, 18, 0xffcf74, INK);
      o(-10, -15, 7, 7, 0xa37860, INK);
      break;
    case 'diamond': {
      const corners = [[-17, -20], [-10, -29], [10, -29], [17, -20], [0, -1], [-17, -20]];
      const points = corners.map(([a, b]) => ({ x: x + a * scale, y: y + b * scale }));
      g.fillStyle(0xa8e4f2).fillPoints(points, true);
      trace(INK, 2, corners);
      trace(0x698ab4, 1.5, [[-17, -20], [17, -20]]);
      trace(0x698ab4, 1.5, [[-10, -29], [-5, -20], [0, -1], [5, -20], [10, -29]]);
      break;
    }
    case 'chef-hat':
      o(-10, -21, 19, 17, CREAM, INK);
      o(10, -21, 19, 17, CREAM, INK);
      o(0, -25, 22, 19, CREAM, INK);
      r(-13, -16, 26, 15, CREAM, 3, INK);
      trace(0xeab17e, 2, [[-12, -7], [12, -7]]);
      break;
    case 'superhero-cape':
      g.fillStyle(0xe8829c).fillTriangle(x - 18 * scale, y - 2 * scale, x + 18 * scale, y - 2 * scale, x, y - 30 * scale);
      trace(INK, 2, [[-18, -2], [0, -30], [18, -2], [-18, -2]]);
      r(-15, -30, 30, 7, 0x8a77b8, 3, INK);
      trace(0xffdb7f, 3, [[3, -20], [-5, -13], [5, -13], [-1, -6]]);
      break;
    case 'gala-dress':
      g.fillStyle(0x9b78c4).fillTriangle(x - 20 * scale, y - 1 * scale, x + 20 * scale, y - 1 * scale, x, y - 30 * scale);
      trace(INK, 2, [[-20, -1], [0, -30], [20, -1], [-20, -1]]);
      trace(0xc6a0e0, 1.5, [[-5, -15], [-12, -3]]);
      trace(0xc6a0e0, 1.5, [[5, -15], [12, -3]]);
      r(-10, -30, 20, 14, 0xe8afd7, 4, INK);
      r(-10, -17, 20, 5, 0xffd995, 3, INK);
      o(0, -14, 5, 5, CREAM);
      for (const a of [-14, 0, 14]) o(a, -6, 2.5, 3, CREAM);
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
    case 'confetti-mascot': {
      const confetti = kind === 'confetti-mascot';
      o(8, -33, 6, confetti ? 16 : 10, confetti ? 0xffd390 : 0xe5a1bd, INK);
      o(-9, -30, 6, confetti ? 15 : 10, confetti ? 0xffd390 : 0xe5a1bd, INK);
      o(0, -15, 34, 31, confetti ? 0x90cbb6 : 0xcaa4de, INK);
      o(-5, -19, 5, 6, INK);
      o(7, -19, 5, 6, INK);
      o(1, -9, 10, 7, 0xffca8f, INK);
      o(-11, -6, 6, 7, 0xf8bad4);
      o(12, -6, 6, 7, 0xf8bad4);
      break;
    }
    case 'bandage':
      r(-17, -19, 34, 16, CREAM, 7, INK);
      r(-3, -18, 6, 14, 0xe59aa9, 1, INK);
      r(-8, -13, 16, 5, 0xe59aa9, 1, INK);
      break;
    case 'pet-treat':
      r(-12, -15, 24, 9, 0xd6a173, 4, INK);
      for (const [a, b] of [[-14, -19], [14, -19], [-14, -7], [14, -7]] as const) o(a, b, 10, 10, 0xd6a173, INK);
      break;
    case 'chalk':
      r(-4, -28, 8, 27, CREAM, 2, INK);
      r(-4, -6, 8, 5, 0xe9a7b8, 2, INK);
      break;
    case 'foam-blue':
    case 'foam-yellow':
    case 'foam-green': {
      const colors: Record<string, number> = { 'foam-blue': 0x84bde4, 'foam-yellow': 0xf2d379, 'foam-green': 0x86d3a4 };
      r(-11, -27, 22, 27, colors[kind], 6, INK);
      r(-6, -35, 12, 10, CREAM, 2, INK);
      o(-4, -17, 5, 5, CREAM);
      o(5, -11, 4, 4, CREAM);
      if (kind === 'foam-green') {
        o(-9, -30, 8, 8, colors[kind], INK);
        o(7, -32, 10, 10, colors[kind], INK);
      }
      break;
    }
    default:
      r(-17, -30, 34, 30, 0xe9b695, 7, INK);
      r(-10, -22, 20, 10, CREAM, 3);
  }
}
