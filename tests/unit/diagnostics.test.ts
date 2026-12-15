import { describe, expect, it } from 'vitest';
import { createInitialWorld } from '../../src/world/initial';
import { DISCOVERIES } from '../../src/world/secrets';
import { createWorldStore } from '../../src/world/store';

describe('local-only diagnostics', () => {
  it('projects only save, screen, drop and four discovery fields', () => {
    const initial = {
      ...createInitialWorld(),
      screen: 'apartment',
      secrets: { [DISCOVERIES.safe]: true, [DISCOVERIES.combo]: true },
    } as const;
    const store = createWorldStore(initial, 'migrated');
    store.recordDropReject('container-full');

    const payload = store.diagnostics();
    expect(payload).toEqual({
      saveOutcome: 'migrated',
      screen: 'apartment',
      schemaVersion: 2,
      dropRejectReason: 'container-full',
      unlockProjection: { safe: true, market: false, salon: false, combo: true },
    });
    expect(Object.keys(payload).sort()).toEqual(['dropRejectReason', 'saveOutcome', 'schemaVersion', 'screen', 'unlockProjection']);
    expect(JSON.stringify(payload)).not.toContain('Lia');
    expect(JSON.stringify(payload)).not.toContain('appearance');
    expect(JSON.stringify(payload)).not.toContain('drugas-life-world:');
  });

  it('clears a stale rejection after a successful world change and tracks the current screen', () => {
    const store = createWorldStore(createInitialWorld());
    store.recordDropReject('no-target');
    store.recordSaveOutcome('ok');
    store.update((world) => ({ ...world, screen: 'market' }));

    expect(store.diagnostics()).toMatchObject({
      saveOutcome: 'ok', screen: 'market', dropRejectReason: null,
      unlockProjection: { safe: false, market: false, salon: false, combo: false },
    });
  });
});
