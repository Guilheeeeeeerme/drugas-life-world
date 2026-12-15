import raw from '../../shared/style-tokens.json';

export type StrokeRole = 'figure' | 'prop' | 'arch';

export interface StyleTokens {
  artStyleVersion: string;
  figureInk: string;
  figureStroke: number;
  propInk: string;
  propStroke: number;
  archInk: string;
  archStroke: number;
  palette: Record<string, string>;
  rooms?: Record<string, { wall: string; trim: string; floor: string }>;
  buildings?: Record<string, { facade: string; roof: string; door: string }>;
}

export function loadStyleTokens(): StyleTokens {
  return raw as StyleTokens;
}

export function hexToPhaserColor(hex: string): number {
  return parseInt(hex.slice(1), 16);
}

export function paletteColor(name: string): string {
  const { palette } = loadStyleTokens();
  return palette[name] ?? palette.cream;
}

export function roomPalette(roomId: string): { wall: string; trim: string; floor: string } {
  const tokens = loadStyleTokens();
  return tokens.rooms?.[roomId] ?? { wall: tokens.palette.wall, trim: tokens.palette.trim, floor: tokens.palette.floor };
}

export function strokeFor(role: StrokeRole, scale = 1): { ink: string; width: number } {
  const t = loadStyleTokens();
  const table: Record<StrokeRole, [string, number]> = {
    figure: [t.figureInk, t.figureStroke],
    prop: [t.propInk, t.propStroke],
    arch: [t.archInk, t.archStroke],
  };
  const [ink, width] = table[role];
  return { ink, width: Math.max(1, width * scale) };
}

/** Bridge Phaser tokens to shell CSS (--ink / --facade family, not a parallel namespace). */
export function cssVariableMap(): Record<string, string> {
  const t = loadStyleTokens();
  const p = t.palette;
  const b = t.buildings ?? {};
  const root: Record<string, string> = {
    '--ink': t.figureInk,
    '--cream': p.mapCream ?? p.cream,
    '--plum': p.plum ?? t.palette.accent,
    '--mint': p.mint ?? '#7cb89a',
    '--wall': p.wall,
    '--trim': p.trim,
    '--accent': p.accent,
    '--path': p.path ?? '#d4a574',
    '--facade': b.default?.facade ?? p.cream,
    '--roof': b.default?.roof ?? p.accent,
    '--door': b.default?.door ?? p.emerald ?? '#2d5a4a',
  };
  for (const id of ['market', 'salon', 'post', 'school', 'care'] as const) {
    const colors = b[id];
    if (!colors) continue;
    root[`--${id}-facade`] = colors.facade;
    root[`--${id}-roof`] = colors.roof;
    root[`--${id}-door`] = colors.door;
  }
  return root;
}

export function injectCssVariables(host: HTMLElement = document.documentElement): void {
  for (const [key, value] of Object.entries(cssVariableMap())) {
    host.style.setProperty(key, value);
  }
}