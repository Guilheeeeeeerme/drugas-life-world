import { diagnosticsFor, type DiagnosticsPayload, type DropRejectReason } from './diagnostics';
import type { PersistenceOutcome } from './persistence';
import type { WorldState } from './types';

export interface WorldStore {
  read(): WorldState;
  update(change: (world: WorldState) => WorldState): void;
  subscribe(listener: (world: WorldState) => void): () => void;
  diagnostics(): DiagnosticsPayload;
  recordSaveOutcome(outcome: PersistenceOutcome): void;
  recordDropReject(reason: DropRejectReason | null): void;
}

export function createWorldStore(initial: WorldState, initialSaveOutcome: PersistenceOutcome = 'reset_initial'): WorldStore {
  let current = initial;
  let saveOutcome = initialSaveOutcome;
  let dropRejectReason: DropRejectReason | null = null;
  const listeners = new Set<(world: WorldState) => void>();

  return {
    read: () => current,
    update(change) {
      const next = change(current);
      if (next === current) return;
      current = next;
      dropRejectReason = null;
      for (const listener of listeners) listener(next);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    diagnostics: () => diagnosticsFor(current, saveOutcome, dropRejectReason),
    recordSaveOutcome(outcome) { saveOutcome = outcome; },
    recordDropReject(reason) { dropRejectReason = reason; },
  };
}
