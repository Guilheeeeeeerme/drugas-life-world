import { describe, expect, it } from 'vitest';
import { cssVariableMap, loadStyleTokens, strokeFor } from '../../src/style/tokens';

describe('style tokens', () => {
  it('loads shared JSON with stroke roles', () => {
    const t = loadStyleTokens();
    expect(t.artStyleVersion).toMatch(/^\d+\.\d+/);
    expect(t.figureStroke).toBeGreaterThan(0);
    expect(t.propStroke).toBeGreaterThan(0);
    expect(t.archStroke).toBeGreaterThan(0);
    expect(t.palette.wall).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('strokeFor scales widths', () => {
    expect(strokeFor('figure', 1).width).toBeGreaterThan(0);
    expect(strokeFor('prop', 2).width).toBeGreaterThan(strokeFor('prop', 1).width);
  });

  it('cssVariableMap uses shell var names', () => {
    const vars = cssVariableMap();
    expect(vars['--ink']).toMatch(/^#/);
    expect(vars['--cream']).toMatch(/^#/);
    expect(vars['--market-facade']).toMatch(/^#/);
    expect(Object.keys(vars).every((k) => k.startsWith('--'))).toBe(true);
  });
});