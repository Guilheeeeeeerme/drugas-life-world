import { describe, expect, it } from 'vitest';
import { apartment } from '../../src/game/scenes/apartment';
import { care } from '../../src/game/scenes/care';
import { market } from '../../src/game/scenes/market';
import { post } from '../../src/game/scenes/post';
import { salon } from '../../src/game/scenes/salon';
import { school } from '../../src/game/scenes/school';
import type { SceneLayout } from '../../src/game/scenes/layout';
import { createInitialWorld } from '../../src/world/initial';
import { buildingIds } from '../../src/world/types';

const layouts: SceneLayout[] = [apartment, market, salon, post, school, care];

describe('City Wave 1 budgets', () => {
  it('keeps interactive props at or below 48 per loaded room', () => {
    for (const layout of layouts) {
      for (const active of layout.bands ?? [layout]) {
        for (const room of active.rooms) {
          const props = active.props.filter(({ bounds }) => bounds.x >= room.x && bounds.x < room.x + 360);
          expect(props.length, `${room.id} interactive prop count`).toBeLessThanOrEqual(48);
        }
      }
    }
  });

  it('authors only City buildings and no Coast or Countryside content', () => {
    const world = createInitialWorld();
    const ids = Object.values(world.items).flatMap(({ placement }) =>
      placement.kind === 'surface' ? [placement.building] : []);
    for (const id of ids) expect(buildingIds).toContain(id);
    expect(ids).toContain('school');
    expect(ids).toContain('care');
    expect(JSON.stringify(world)).not.toMatch(/coast|countryside|beach-house|farm-village/i);
  });
});
