import type { WorldState } from './types';

export interface WorldStore {
  read(): WorldState;
  update(change: (world: WorldState) => WorldState): void;
  subscribe(listener: (world: WorldState) => void): () => void;
}

export function createWorldStore(initial: WorldState): WorldStore {
  let current = initial;
  const listeners = new Set<(world: WorldState) => void>();

  return {
    read: () => current,
    update(change) {
      const next = change(current);
      if (next === current) return;
      current = next;
      for (const listener of listeners) listener(next);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
