import { SCHEMA_VERSION, type PersistenceOutcome } from './persistence';
import { DISCOVERIES } from './secrets';
import type { Screen, WorldState } from './types';

export const dropRejectReasons = [
  'invalid-item', 'no-target', 'container-closed', 'container-full', 'container-cycle',
  'occupied-slot', 'incompatible-target', 'missing-actor', 'invalid-recipe',
] as const;
export type DropRejectReason = typeof dropRejectReasons[number];
export type DiscoveryKey = keyof typeof DISCOVERIES;
export type UnlockProjection = Record<DiscoveryKey, boolean>;

export interface DiagnosticsPayload {
  saveOutcome: PersistenceOutcome;
  screen: Screen;
  schemaVersion: number;
  dropRejectReason: DropRejectReason | null;
  unlockProjection: UnlockProjection;
}

export function projectDiscoveries(world: WorldState): UnlockProjection {
  return {
    safe: Boolean(world.secrets[DISCOVERIES.safe]),
    market: Boolean(world.secrets[DISCOVERIES.market]),
    salon: Boolean(world.secrets[DISCOVERIES.salon]),
    combo: Boolean(world.secrets[DISCOVERIES.combo]),
  };
}

export function diagnosticsFor(
  world: WorldState,
  saveOutcome: PersistenceOutcome,
  dropRejectReason: DropRejectReason | null,
): DiagnosticsPayload {
  return { saveOutcome, screen: world.screen, schemaVersion: SCHEMA_VERSION, dropRejectReason, unlockProjection: projectDiscoveries(world) };
}
