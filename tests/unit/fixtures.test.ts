import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildAfterSandwichWorld } from '../../src/world/fixtures';
import { createInitialWorld } from '../../src/world/initial';

function loadFixture(name: string): unknown {
  return JSON.parse(readFileSync(`shared/fixtures/${name}`, 'utf8'));
}

describe('shared fixtures', () => {
  it('initial fixture matches createInitialWorld character ids', () => {
    const fixture = loadFixture('initial-world.json') as ReturnType<typeof createInitialWorld>;
    const live = createInitialWorld();
    expect(Object.keys(fixture.characters).sort()).toEqual(Object.keys(live.characters).sort());
  });

  it('initial fixture matches createInitialWorld', () => {
    expect(loadFixture('initial-world.json')).toEqual(createInitialWorld());
  });

  it('after-sandwich fixture matches first-playable cooking outcome', () => {
    const fixture = loadFixture('after-sandwich.json') as ReturnType<typeof buildAfterSandwichWorld>;
    const live = buildAfterSandwichWorld();
    expect(fixture).toEqual(live);
    expect(fixture.items['market-bread'].placement).toEqual({ kind: 'removed' });
    expect(fixture.items['market-cheese'].placement).toEqual({ kind: 'removed' });
    const sandwich = Object.values(fixture.items).find(({ kind }) => kind === 'hot-sandwich');
    expect(sandwich?.id).toBe('market-bread-prepared');
    expect(sandwich?.placement).toMatchObject({ kind: 'container', containerId: 'apartment-kitchen-cooker' });
    expect(fixture.characters.lia.placement).toMatchObject({
      kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180,
    });
  });
});