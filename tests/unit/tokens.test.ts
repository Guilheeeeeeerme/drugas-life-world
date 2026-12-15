import { describe, expect, it } from 'vitest';
import { loadStyleTokens } from '../../src/style/tokens';

describe('style tokens', () => {
  it('loads shared JSON with stroke roles', () => {
    const t = loadStyleTokens();
    expect(t.artStyleVersion).toMatch(/^\d+\.\d+/);
    expect(t.figureStroke).toBeGreaterThan(0);
    expect(t.palette.wall).toBeTruthy();
  });
});