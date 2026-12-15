import type Phaser from 'phaser';
import type { Character, Expression } from '../world/types';
import type { Point } from '../game/drop';
import { CREAM, INK, line, oval, rect } from '../game/scenes/layout';

interface Brush {
  shape(x: number, y: number, w: number, h: number, color: number, edge?: number): void;
  stroke(color: number, width: number, ...points: Point[]): void;
}

const closedEyes: Expression[] = ['sleep', 'laugh', 'cry'];
const openMouth: Partial<Record<Expression, [number, number]>> = {
  laugh: [15, 10], surprise: [8, 10], scared: [13, 7], cry: [11, 7],
};

function head({ shape: o, stroke }: Brush, appearance: Character['appearance'], expression: Expression, y: number): void {
  const skin = tint(appearance.skin, 0xf2ad8b);
  const hair = tint(appearance.hair, 0x53314a);
  const { cut } = appearance;
  const l = (color: number, width: number, ...points: number[][]) =>
    stroke(color, width, ...points.map(([x, dy]) => ({ x, y: y + dy })));

  if (cut === 'bob') o(0, y + 5, 66, 58, hair, INK);
  if (cut === 'buns' || cut === 'puffs') {
    const width = cut === 'buns' ? 19 : 24;
    o(-27, y - 20, width, width, hair, INK);
    o(27, y - 20, width, width, hair, INK);
  }
  o(-28, y + 4, 12, 14, skin, INK);
  o(28, y + 4, 12, 14, skin, INK);
  o(0, y, 57, 51, hair, INK);
  o(0, y + 5, 53, 41, skin);
  const fringe = cut === 'bob' ? [0, -15, 51, 14] : [-9, -17, 35, 15];
  o(fringe[0], y + fringe[1], fringe[2], fringe[3], hair);
  if (cut === 'curls' || cut === 'crop') {
    for (const x of [-18, -6, 7, 18]) o(x, y - 16, 17, cut === 'curls' ? 16 : 8, hair);
  } else if (cut === 'sweep') {
    o(10, y - 19, 29, 13, hair);
    l(0xa8829c, 1.5, [-13, -17], [0, -21], [13, -22]);
  } else {
    o(cut === 'puffs' ? 17 : 20, y - 14, 11, 6, tint(appearance.accent, CREAM));
  }
  for (const x of [-17, 17]) o(x, y + 12, 8, 4, 0xe58f8c);
  for (const x of [-10, 10]) {
    if (closedEyes.includes(expression)) {
      l(INK, 2, [x - 4, 3], [x, 5], [x + 4, 3]);
    } else if (expression === 'love') {
      o(x - 1.8, y + 2, 5, 5, 0xce5070);
      o(x + 1.8, y + 2, 5, 5, 0xce5070);
      l(0xce5070, 2.5, [x - 2, 4], [x, 6], [x + 2, 4]);
    } else {
      o(x, y + 3, 4.8, expression === 'surprise' ? 8 : 6, INK);
    }
    if (expression === 'angry' || expression === 'scared') {
      const tilt = x < 0 ? 3 : -3;
      l(INK, 2, [x - 4, -5 - tilt], [x + 4, -5 + tilt]);
    }
    if (expression === 'cry') o(x, y + 11, 4, 8, 0x83c5e2);
  }

  const mouth = openMouth[expression];
  if (mouth) {
    o(0, y + 14, ...mouth, INK);
    if (expression === 'laugh') o(0, y + 12, 9, 2.5, CREAM);
  } else if (expression === 'sleep') {
    o(0, y + 14, 5, 4, INK);
  } else if (expression === 'angry') {
    l(INK, 2, [-5, 16], [0, 13], [5, 16]);
  } else {
    l(INK, 2, [-5, 12], [0, 15], [5, 12]);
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
  const skin = tint(appearance.skin, 0xf2ad8b);
  const shirt = tint(appearance.shirt, 0xb880bd);
  const accent = tint(appearance.accent, CREAM);
  const rise = avatarRise(pose);
  const r = (a: number, b: number, w: number, h: number, color: number, radius: number) =>
    rect(g, x + a * scale, y + b * scale, w * scale, h * scale, color, radius * scale, INK);
  const o = (a: number, b: number, w: number, h: number, color: number, edge?: number) =>
    oval(g, x + a * scale, y + b * scale, w * scale, h * scale, color, edge);
  const stroke: Brush['stroke'] = (color, width, ...points) =>
    line(g, color, width, ...points.map((p) => ({ x: x + p.x * scale, y: y + p.y * scale })));

  g.fillStyle(INK, 0.19).fillEllipse(x, y + 1, 66 * scale, 10 * scale);
  const torso = 32 - rise;
  const low = pose === 'seated' ? 3 : 0;
  for (const side of [-1, 1]) {
    const footX = side * (11 + low);
    o(footX, -5, 18, 11, 0x646486, INK);
    o(side * 25, torso + 13, 16, 17, skin, INK);
  }
  r(-23, torso - 7, 46, Math.max(13, -torso), shirt, 12);
  o(0, torso + 9, 12, 12, accent, INK);
  o(0, torso + 9, 4, 4, shirt);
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
        ctx.lineWidth = 2;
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
  brush.shape(0, 29, 48, 25, tint(avatar.appearance.shirt, 0xb880bd), INK);
  head(brush, avatar.appearance, avatar.expression, 0);
  ctx.restore();
}
