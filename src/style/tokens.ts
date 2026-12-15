import raw from '../../shared/style-tokens.json';

export interface StyleTokens {
  artStyleVersion: string;
  figureInk: string;
  figureStroke: number;
  propInk: string;
  propStroke: number;
  archInk: string;
  archStroke: number;
  palette: Record<string, string>;
}

export function loadStyleTokens(): StyleTokens {
  return raw as StyleTokens;
}

export function hexToPhaserColor(hex: string): number {
  return parseInt(hex.slice(1), 16);
}