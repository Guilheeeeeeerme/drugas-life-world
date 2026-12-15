import { mountDrawer } from './characters/drawer';
import { characterSceneHooks } from './characters/sceneCharacters';
import { createGame, type GameController } from './game/createGame';
import { mountShell } from './ui/shell';
import './ui/styles.css';
import { createInitialWorld } from './world/initial';
import { loadWorld, saveWorld } from './world/persistence';
import { restoreWorld } from './world/restore';
import { createWorldStore } from './world/store';
import { buildingIds, type BuildingId, type Screen } from './world/types';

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
const initial = createInitialWorld();
const saved = storage ? loadWorld(storage) : initial;
const store = createWorldStore({
  ...saved,
  characters: { ...initial.characters, ...saved.characters },
  items: { ...initial.items, ...saved.items },
  props: { ...initial.props, ...saved.props },
});
const shell = mountShell(root, navigate, {
  toggleSound: () => store.update((world) => ({ ...world, soundEnabled: !world.soundEnabled })),
  restore: () => store.update(restoreWorld),
});
let dirty = false;
let game: GameController | undefined;

function navigate(screen: Screen): void {
  store.update((world) => world.screen === screen ? world : { ...world, screen });
}

function persist(): void {
  if (dirty && storage) dirty = !saveWorld(storage, store.read());
}

function render(screen: Screen): void {
  shell.render(screen);
  if ((buildingIds as readonly Screen[]).includes(screen)) {
    if (!game) {
      game = createGame(shell.sceneHost, store, characterSceneHooks((id) => drawer.openExpressions(id)));
      const drawer = mountDrawer(shell.sceneHost, store, game);
    }
    game.show(screen as BuildingId);
  } else {
    game?.hide();
  }
}

store.subscribe((world) => {
  dirty = true;
  persist();
  render(world.screen);
  shell.setSoundEnabled(world.soundEnabled);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') persist();
});
window.addEventListener('pagehide', persist);

render(store.read().screen);
shell.setSoundEnabled(store.read().soundEnabled);
