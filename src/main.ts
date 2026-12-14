import { mountShell } from './ui/shell';
import './ui/styles.css';
import { createInitialWorld } from './world/initial';
import { loadWorld, saveWorld } from './world/persistence';
import { restoreWorld } from './world/restore';
import { createWorldStore } from './world/store';
import type { Screen } from './world/types';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Game root is missing');

function getStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

const storage = getStorage();
const store = createWorldStore(storage ? loadWorld(storage) : createInitialWorld());
const shell = mountShell(root, navigate, {
  toggleSound: () => store.update((world) => ({ ...world, soundEnabled: !world.soundEnabled })),
  restore: () => store.update(restoreWorld),
});
let dirty = false;

function navigate(screen: Screen): void {
  store.update((world) => world.screen === screen ? world : { ...world, screen });
}

function persist(): void {
  if (dirty && storage) dirty = !saveWorld(storage, store.read());
}

store.subscribe((world) => {
  dirty = true;
  persist();
  shell.render(world.screen);
  shell.setSoundEnabled(world.soundEnabled);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') persist();
});
window.addEventListener('pagehide', persist);

shell.render(store.read().screen);
shell.setSoundEnabled(store.read().soundEnabled);
