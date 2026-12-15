import type Phaser from 'phaser';
import type { Character, Expression } from '../world/types';
import type { Point } from '../game/drop';
import { hexToPhaserColor, loadStyleTokens, paletteColor } from '../style/tokens';
import { CREAM, line, oval, rect } from '../game/scenes/layout';

const tokens = loadStyleTokens();
const FIGURE = hexToPhaserColor(tokens.figureInk);
const SKIN_FB = hexToPhaserColor(paletteColor('skinFallback'));
const IRIS = hexToPhaserColor(paletteColor('iris'));

interface Brush {
  shape(x: number, y: number, w: number, h: number, color: number, edge?: number): void;
  stroke(color: number, width: number, ...points: Point[]): void;
}

const closedEyes: Expression[] = ['sleep', 'laugh', 'cry'];
const openMouth: Partial<Record<Expression, [number, number]>> = {
  laugh: [15, 10], surprise: [8, 10], scared: [13, 7], cry: [11, 7],
};

function almondEye(
  { shape: o, stroke: l }: Brush,
  x: number,
  y: number,
  expression: Expression,
): void {
  if (closedEyes.includes(expression)) {
    l(FIGURE, 2, { x: x - 5, y: y + 3 }, { x, y: y + 5 }, { x: x + 5, y: y + 3 });
    return;
  }
  if (expression === 'love') {
    o(x - 1.8, y + 2, 5, 5, 0xce5070, FIGURE);
    o(x + 1.8, y + 2, 5, 5, 0xce5070, FIGURE);
    l(0xce5070, 2.5, { x: x - 2, y: y + 4 }, { x, y: y + 6 }, { x: x + 2, y: y + 4 });
    return;
  }
  o(x, y + 3, 10, 6, CREAM, FIGURE);
  const irisH = expression === 'surprise' ? 7 : 5.5;
  o(x, y + 3, 6, irisH, IRIS);
  o(x, y + 3, 3, 4, FIGURE);
  o(x + 1.5, y + 1, 2.2, 2.2, 0xffffff);
  if (expression === 'angry' || expression === 'scared') {
    const tilt = x < 0 ? 3 : -3;
    l(FIGURE, 2, { x: x - 5, y: y - 4 - tilt }, { x: x + 5, y: y - 4 + tilt });
  }
  if (expression === 'cry') o(x, y + 11, 4, 8, 0x83c5e2);
}

function head({ shape: o, stroke: l }: Brush, appearance: Character['appearance'], expression: Expression, y: number): void {
  const skin = tint(appearance.skin, SKIN_FB);
  const hair = tint(appearance.hair, 0x53314a);
  const { cut } = appearance;
  const strokeLine = (color: number, width: number, ...points: number[][]) =>
    l(color, width, ...points.map(([x, dy]) => ({ x, y: y + dy })));

  if (cut === 'bob') o(0, y + 4, 68, 60, hair, FIGURE);
  if (cut === 'buns' || cut === 'puffs') {
    const width = cut === 'buns' ? 20 : 25;
    o(-28, y - 22, width, width, hair, FIGURE);
    o(28, y - 22, width, width, hair, FIGURE);
  }
  o(-29, y + 3, 13, 15, skin, FIGURE);
  o(29, y + 3, 13, 15, skin, FIGURE);
  o(0, y - 2, 58, 54, hair, FIGURE);
  o(0, y + 4, 54, 44, skin);
  const fringe = cut === 'bob' ? [0, -16, 52, 15] : [-10, -18, 36, 16];
  o(fringe[0], y + fringe[1], fringe[2], fringe[3], hair);
  if (cut === 'curls' || cut === 'crop') {
    for (const x of [-19, -6, 7, 19]) o(x, y - 17, 18, cut === 'curls' ? 17 : 9, hair);
  } else if (cut === 'sweep') {
    o(11, y - 20, 30, 14, hair);
    strokeLine(0xa8829c, 1.5, [-14, -18], [0, -22], [14, -23]);
  } else {
    o(cut === 'puffs' ? 18 : 21, y - 15, 12, 7, tint(appearance.accent, CREAM));
  }
  for (const x of [-18, 18]) o(x, y + 13, 8, 4, 0xe58f8c);
  for (const x of [-11, 11]) almondEye({ shape: o, stroke: l }, x, y, expression);

  const mouth = openMouth[expression];
  if (mouth) {
    o(0, y + 15, ...mouth, FIGURE);
    if (expression === 'laugh') o(0, y + 13, 9, 2.5, CREAM);
  } else if (expression === 'sleep') {
    o(0, y + 15, 5, 4, FIGURE);
  } else if (expression === 'angry') {
    l(FIGURE, 2, { x: -5, y: y + 17 }, { x: 0, y: y + 14 }, { x: 5, y: y + 17 });
  } else {
    l(FIGURE, 2, { x: -5, y: y + 13 }, { x: 0, y: y + 16 }, { x: 5, y: y + 13 });
  }
}

function tint(value: string | undefined, fallback: number): number {
  return /^[0-9a-f]{6}$/i.test(value ?? '') ? Number.parseInt(value!, 16) : fallback;
}

export function avatarRise(pose: string | undefined): number {
  if (pose === 'resting') return 47;
  if (pose === 'seated' || pose === 'bathing') return 59;
  return 76;
}

export function drawAvatar(g: Phaser.GameObjects.Graphics, avatar: Character, position: Point, scale: number): void {
  const { x, y } = position;
  const { appearance, pose, expression } = avatar;
  const skin = tint(appearance.skin, SKIN_FB);
  const shirt = tint(appearance.shirt, 0xb880bd);
  const accent = tint(appearance.accent, CREAM);
  const shoe = 0x4a4568;
  const rise = avatarRise(pose);
  const edge = FIGURE;
  const r = (a: number, b: number, w: number, h: number, color: number, radius: number) =>
    rect(g, x + a * scale, y + b * scale, w * scale, h * scale, color, radius * scale, edge, scale);
  const o = (a: number, b: number, w: number, h: number, color: number, e?: number) =>
    oval(g, x + a * scale, y + b * scale, w * scale, h * scale, color, e ?? edge, scale);
  const stroke: Brush['stroke'] = (color, width, ...points) =>
    line(g, color, width, ...points.map((p) => ({ x: x + p.x * scale, y: y + p.y * scale })));

  g.fillStyle(FIGURE, 0.19).fillEllipse(x, y + 1, 68 * scale, 10 * scale);
  const torso = 34 - rise;
  const low = pose === 'seated' ? 4 : 0;
  const legDrop = pose === 'seated' ? 8 : 0;
  for (const side of [-1, 1]) {
    const footX = side * (12 + low);
    o(footX, -6 + legDrop, 20, 12, shoe, edge);
    o(side * 12, -18 + legDrop, 17, 24, skin, edge);
    o(side * 13, -36 + legDrop, 18, 22, skin, edge);
    o(side * 42, torso + 6, 13, 13, skin, edge);
    o(side * 30, torso - 4, 15, 28, skin, edge);
  }
  r(-24, torso - 10, 48, Math.max(16, -torso + 8), shirt, 14);
  o(0, torso + 11, 13, 13, accent, edge);
  o(0, torso + 11, 4, 4, shirt);
  if (pose === 'bathing') {
    for (const side of [-1, 1]) o(side * 18, -7, 22, 13, 0xfffded, 0x94c2cd);
    o(0, -4, 29, 11, 0xfffded, 0x94c2cd);
  }
  head({ shape: o, stroke }, appearance, pose === 'resting' ? 'sleep' : expression, -rise);
}

export function paintPortrait(canvas: HTMLCanvasElement, avatar: Character): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const css = (color: number) => '#' + color.toString(16).padStart(6, '0');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height * 0.48);
  const scale = canvas.width / 86;
  ctx.scale(scale, scale);
  const brush: Brush = {
    shape(x, y, w, h, color, edge) {
      ctx.beginPath();
      ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = css(color);
      ctx.fill();
      if (edge !== undefined) {
        ctx.lineWidth = tokens.figureStroke;
        ctx.strokeStyle = css(edge);
        ctx.stroke();
      }
    },
    stroke(color, width, ...points) {
      ctx.beginPath();
      for (const { x, y } of points) ctx.lineTo(x, y);
      ctx.lineWidth = width;
      ctx.strokeStyle = css(color);
      ctx.stroke();
    },
  };
  brush.shape(0, 31, 50, 26, tint(avatar.appearance.shirt, 0xb880bd), FIGURE);
  head(brush, avatar.appearance, avatar.expression, 0);
  ctx.restore();
}