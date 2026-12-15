import type Phaser from 'phaser';
import { avatarCatalog } from '../content/avatarCatalog';
import type { Character, Expression } from '../world/types';
import type { Point } from '../game/drop';
import { CREAM, INK, line, oval, rect } from '../game/scenes/layout';

interface Brush {
  shape(x: number, y: number, w: number, h: number, color: number, edge?: number): void;
  box(x: number, y: number, w: number, h: number, color: number, radius: number, edge?: number): void;
  stroke(color: number, width: number, ...points: Point[]): void;
}

const closedEyes: Expression[] = ['sleep', 'laugh', 'cry'];
const openMouth: Partial<Record<Expression, [number, number]>> = {
  laugh: [15, 10], surprise: [8, 10], scared: [13, 7], cry: [11, 7],
};
const eyes: Record<string, [number, number]> = {
  dot: [4.8, 6], round: [7, 7], oval: [5, 9], large: [8, 10], wide: [9, 5],
  almond: [8, 4], small: [3, 4], sleepy: [7, 2.5], star: [7, 7], lash: [6, 8],
};

type Shape = [x: number, y: number, w: number, h: number];
const silhouettes: Record<string, Shape[]> = {
  buns: [[-27, -20, 19, 19], [27, -20, 19, 19]],
  curls: [[-22, -14, 23, 25], [22, -14, 23, 25]],
  bob: [[0, 5, 66, 58]],
  sweep: [[17, -17, 30, 23]],
  puffs: [[-27, -20, 26, 26], [27, -20, 26, 26]],
  braids: [[-25, 18, 14, 43], [25, 18, 14, 43]],
  pony: [[27, 3, 21, 47]],
  waves: [[-26, 10, 22, 57], [24, 12, 23, 56]],
  page: [[0, -4, 67, 43]],
  tuft: [[-9, -23, 20, 22], [3, -24, 17, 18]],
};
const fringes: Record<string, Shape[]> = {
  side: [[-10, -17, 37, 15]],
  straight: [[0, -14, 50, 15]],
  short: [[-6, -19, 29, 11]],
  curly: [[-18, -14, 15, 12], [-5, -13, 15, 15], [8, -14, 15, 12], [20, -16, 12, 9]],
  split: [[-15, -13, 27, 13], [16, -13, 25, 13]],
  quiff: [[5, -22, 39, 19]],
  zigzag: [[-19, -14, 13, 13], [-7, -11, 12, 16], [6, -15, 13, 13], [18, -11, 12, 15]],
  soft: [[-16, -12, 22, 13], [0, -15, 23, 14], [15, -18, 22, 12]],
  long: [[-18, -10, 19, 27], [-9, -15, 27, 15]],
};
const mouths: Record<string, number[][]> = {
  smile: [[-5, 12], [0, 15], [5, 12]],
  tiny: [[-3, 13], [0, 14], [3, 13]],
  line: [[-5, 14], [5, 14]],
  heart: [[-5, 13], [-2, 12], [0, 15], [2, 12], [5, 13]],
  wide: [[-7, 12], [-4, 16], [4, 16], [7, 12]],
  'line-up': [[-5, 15], [1, 15], [5, 12]],
};

function head({ shape, box, stroke }: Brush, appearance: Character['appearance'], expression: Expression, y: number, view = 0): void {
  const skin = tint(appearance.skin, 0xf2ad8b);
  const hair = tint(appearance.dye ?? appearance.hair, 0x53314a);
  const cut = appearance.style ?? appearance.cut;
  const fringe = appearance.combed ? 'side' : appearance.fringe ?? (cut === 'bob' ? 'straight' : cut === 'curls' ? 'curly' : 'side');
  const o = (x: number, dy: number, w: number, h: number, color: number, edge?: number) => shape(x, y + dy, w, h, color, edge);
  const l = (color: number, width: number, ...points: number[][]) =>
    stroke(color, width, ...points.map(([x, dy]) => ({ x, y: y + dy })));
  const rear = view === 2;
  const profile = view === 1 || view === 3;
  const faceX = profile ? 11 : 0;
  const face = (x: number) => profile ? faceX + x * 0.55 : x;

  for (const [x, dy, w, h] of silhouettes[cut] ?? []) o(x, dy, w, h, hair, INK);
  for (const x of profile ? [-18] : [-28, 28]) o(x, 4, 12, 14, skin, INK);
  o(0, 0, profile ? 51 : 57, 51, cut === 'bald' ? skin : hair, INK);
  if (rear) return;
  o(faceX, 5, profile ? 35 : 53, 41, skin);
  if (cut !== 'bald') for (const [x, dy, w, h] of fringes[fringe] ?? []) o(x, dy, w, h, hair);
  if (!appearance.fringe && ['bob', 'buns', 'puffs'].includes(cut)) o(18, -14, 11, 6, tint(appearance.accent, CREAM));
  if (appearance.shine && cut !== 'bald') {
    l(0xffefca, 2, [-15, -18], [-6, -21], [5, -21]);
    star(l, 15, -18, 5, 0xffefca);
  }
  if (appearance.facial) o(faceX, 9, profile ? 30 : 45, 27, 0xa9ce92);
  const cheeks = profile ? [12] : [-17, 17];
  for (const x of cheeks) {
    if (appearance.blush !== 'none') o(face(x), 12, 8, 4, 0xe58f8c);
    if (appearance.freckles === 'on') for (const dot of [-3, 0, 3]) o(face(x + dot), 9 + Math.abs(dot) / 2, 1.9, 1.9, 0xa76655);
  }
  if (appearance.bandage === 'on') box(face(-19) - 5, y + 11, 10, 5, 0xe9b480, 2, INK);
  if (appearance.hearingAid === 'on') {
    o(profile ? -19 : 27, 7, 6, 10, 0x9b75be, INK);
    l(0xe9c9eb, 1, [profile ? -19 : 27, 3], [profile ? -21 : 29, 7]);
  }

  for (const x of profile ? [face(8)] : [-10, 10]) {
    const [w, h] = eyes[appearance.eye] ?? eyes.dot;
    const iris = tint(appearance.iris, INK);
    if (closedEyes.includes(expression)) {
      l(INK, 2, [x - 4, 3], [x, 5], [x + 4, 3]);
    } else if (expression === 'love') {
      o(x - 1.8, 2, 5, 5, 0xce5070);
      o(x + 1.8, 2, 5, 5, 0xce5070);
      l(0xce5070, 2.5, [x - 2, 4], [x, 6], [x + 2, 4]);
    } else if (appearance.eye === 'star') {
      star(l, x, 3, 4, iris);
    } else {
      o(x, 3, w, expression === 'surprise' ? h + 2 : h, iris);
      if (w >= 6) o(x - 1, 2, 2, 2, CREAM);
      if (appearance.eye === 'lash') l(INK, 1.4, [x, 1], [x + 4, -1]);
    }
    const brow = appearance.brow ?? 'none';
    const upset = expression === 'angry' || expression === 'scared';
    if (upset || brow !== 'none') {
      const width = brow === 'short' ? 3 : brow === 'long' ? 6 : 4;
      const tilt = upset ? (x < 0 ? 3 : -3) : brow === 'up' ? -2 : brow === 'down' ? 2 : 0;
      l(INK, brow === 'thick' ? 3 : 1.5, [x - width, -5 - tilt], [x, brow === 'curved' ? -8 : -6], [x + width, -5 + tilt]);
    }
    if (expression === 'cry') o(x, 11, 4, 8, 0x83c5e2);

    const glasses = appearance.glasses;
    if (glasses && glasses !== 'none') {
      if (glasses === 'square') box(x - 8, y - 3, 16, 11, 0xf1bfaa, 2, INK);
      else if (glasses === 'half') l(INK, 2, [x - 8, 4], [x - 5, 8], [x + 6, 8], [x + 8, 4]);
      else if (glasses === 'cat') l(INK, 2, [x - 8, 1], [x - 10, -4], [x + 9, -1], [x + 6, 7], [x - 4, 7], [x - 8, 1]);
      else if (glasses === 'heart') l(0xcf6c91, 2, [x, 0], [x - 6, -3], [x - 8, 2], [x, 9], [x + 8, 2], [x + 6, -3], [x, 0]);
      else if (glasses === 'sun') o(x, 3, 17, 13, 0x654d65, INK);
      else l(INK, 1.6, [x - 8, 3], [x - 5, -3], [x + 5, -3], [x + 8, 3], [x + 5, 9], [x - 5, 9], [x - 8, 3]);
      if (!profile) l(INK, 1.4, [-3, 2], [3, 2]);
    }
  }

  if (appearance.nose === 'dot') o(face(0), 9, 2.6, 2.2, 0xae7058);
  if (appearance.nose === 'button') o(face(0), 9, 5, 3, skin, 0xae7058);
  if (appearance.nose === 'hook') l(0xae7058, 1.5, [face(0), 5], [face(2), 9], [face(-1), 10]);

  const mouth = openMouth[expression];
  const style = appearance.mouth ?? 'smile';
  if (mouth) {
    o(face(0), 14, ...mouth, INK);
    if (expression === 'laugh') o(face(0), 12, 9, 2.5, CREAM);
  } else if (expression === 'sleep') {
    o(face(0), 14, 5, 4, INK);
  } else if (expression === 'angry') {
    l(INK, 2, [face(-5), 16], [face(0), 13], [face(5), 16]);
  } else if (style === 'grin') {
    o(face(0), 14, 13, 7, CREAM, INK);
  } else if (style === 'oval' || style === 'pout' || style === 'lower') {
    o(face(0), 14, style === 'lower' ? 13 : 7, style === 'pout' ? 4 : 6, style === 'oval' ? INK : 0xc47687);
  } else {
    l(INK, 2, ...(mouths[style] ?? mouths.smile).map(([x, dy]) => [face(x), dy]));
  }

  if (appearance.accessory === 'bow') {
    o(13, -21, 13, 8, 0xe497a8, INK);
    o(23, -21, 13, 8, 0xe497a8, INK);
    o(18, -21, 5, 6, 0xffddad, INK);
  }
  if (appearance.accessory === 'flower') {
    for (const [x, dy] of [[15, -24], [10, -20], [19, -19], [14, -15]]) o(x, dy, 8, 8, 0xe5a1ba);
    o(15, -20, 6, 6, 0xf6ce82, INK);
  }
  if (appearance.accessory === 'star') star(l, 16, -20, 6, 0xffd573);
  if (appearance.accessory === 'band') l(0xcb78a5, 4, [-24, -14], [-15, -22], [0, -25], [15, -22], [24, -14]);
}

function star(stroke: (color: number, width: number, ...points: number[][]) => void, x: number, y: number, radius: number, color: number): void {
  const points = Array.from({ length: 11 }, (_, index) => {
    const angle = index * Math.PI / 5 - Math.PI / 2;
    const length = index % 2 ? radius * 0.45 : radius;
    return [x + Math.cos(angle) * length, y + Math.sin(angle) * length];
  });
  stroke(color, 1.7, ...points);
}

function tint(value: string | undefined, fallback: number): number {
  return value && /^[0-9a-f]{6}$/i.test(value) ? Number.parseInt(value, 16) : fallback;
}

export function avatarRise(pose: string | undefined): number {
  if (pose === 'resting') return 47;
  if (pose === 'seated' || pose === 'bathing' || pose === 'washing') return 59;
  return 76;
}

function body(brush: Brush, avatar: Character, view: number): void {
  const { shape: o, box: r, stroke } = brush;
  const { appearance, pose, expression } = avatar;
  const skin = tint(appearance.skin, 0xf2ad8b);
  const shirt = tint(appearance.shirt, 0xb880bd);
  const accent = tint(appearance.accent, CREAM);
  const shoes = tint(appearance.shoes, 0x646486);
  const rise = avatarRise(pose);
  const torso = 32 - rise;
  const low = pose === 'seated' ? 3 : 0;
  const halfWidth = view % 2 ? 15 : appearance.body === 'adult' ? 26 : appearance.body === 'baby' ? 19 : 23;
  for (const side of [-1, 1]) {
    o(side * (low + halfWidth / 2), -5, 18, 11, shoes, INK);
    o(side * (halfWidth + 2), torso + 13, 16, 17, skin, INK);
  }
  r(-halfWidth, torso - 7, halfWidth * 2, Math.max(13, -torso), shirt, 12, INK);

  if (view !== 2) {
    const style = avatarCatalog.shirt.findIndex(({ value }) => value === appearance.shirt);
    if (style < 3 || style === 11) {
      o(0, torso + 9, 12, 12, accent, INK);
      o(0, torso + 9, 4, 4, shirt);
    } else if (style < 6) {
      for (const y of [5, 12, 19]) r(-halfWidth + 4, torso + y, (halfWidth - 4) * 2, 3, accent, 1);
    } else if (style < 9) {
      for (const x of [-8, 0, 8]) o(x, torso + 10, 5, 5, accent);
    } else {
      stroke(accent, 3, { x: -10, y: torso }, { x: 0, y: torso + 10 }, { x: 10, y: torso });
    }
    if (appearance.body === 'baby') o(0, torso + 18, 16, 10, 0xffedbe, INK);
  }
  if (pose === 'bathing' || pose === 'washing') {
    const bubbleY = pose === 'washing' ? -rise - 20 : 0;
    for (const side of [-1, 1]) o(side * 18, bubbleY - 7, 22, 13, 0xfffded, 0x94c2cd);
    if (pose === 'bathing') o(0, -4, 29, 11, 0xfffded, 0x94c2cd);
  }
  head(brush, appearance, pose === 'resting' ? 'sleep' : expression, -rise, view);
}

export function drawAvatar(g: Phaser.GameObjects.Graphics, avatar: Character, position: Point, scale: number): void {
  const { x, y } = position;
  const brush: Brush = {
    shape: (a, b, w, h, color, edge) => oval(g, x + a * scale, y + b * scale, w * scale, h * scale, color, edge),
    box: (a, b, w, h, color, radius, edge) => rect(g, x + a * scale, y + b * scale, w * scale, h * scale, color, radius * scale, edge),
    stroke: (color, width, ...points) => line(g, color, width, ...points.map((p) => ({ x: x + p.x * scale, y: y + p.y * scale }))),
  };
  g.fillStyle(INK, 0.19).fillEllipse(x, y + 1, 66 * scale, 10 * scale);
  body(brush, avatar, 0);
}

function canvasBrush(ctx: CanvasRenderingContext2D): Brush {
  const css = (color: number) => '#' + color.toString(16).padStart(6, '0');
  function fill(color: number, edge?: number): void {
    ctx.fillStyle = css(color);
    ctx.fill();
    if (edge !== undefined) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = css(edge);
      ctx.stroke();
    }
  }
  return {
    shape(x, y, w, h, color, edge) {
      ctx.beginPath();
      ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
      fill(color, edge);
    },
    box(x, y, w, h, color, radius, edge) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      fill(color, edge);
    },
    stroke(color, width, ...points) {
      ctx.beginPath();
      for (const { x, y } of points) ctx.lineTo(x, y);
      ctx.lineWidth = width;
      ctx.strokeStyle = css(color);
      ctx.stroke();
    },
  };
}

export function paintPortrait(canvas: HTMLCanvasElement, avatar: Character): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height * 0.48);
  ctx.scale(canvas.width / 86, canvas.width / 86);
  const brush = canvasBrush(ctx);
  brush.shape(0, 29, 48, 25, tint(avatar.appearance.shirt, 0xb880bd), INK);
  head(brush, avatar.appearance, avatar.expression, 0);
  ctx.restore();
}

export function paintPreview(canvas: HTMLCanvasElement, avatar: Character, view: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const scale = canvas.height / 132;
  ctx.translate(canvas.width / 2, canvas.height * 0.9);
  ctx.scale(view === 3 ? -scale : scale, scale);
  const brush = canvasBrush(ctx);
  brush.shape(0, 1, 68, 10, 0xcc99ae);
  body(brush, { ...avatar, pose: undefined }, view);
  ctx.restore();
}
