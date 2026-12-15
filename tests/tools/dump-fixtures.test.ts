import { describe, it } from 'vitest';
import { dumpFixtures } from '../../src/world/fixtures';

describe('fixture tooling', () => {
  it('dumps shared world fixtures', () => {
    dumpFixtures();
  });
});