import { mountCreator } from './characters/creator';
import { mountDrawer } from './characters/drawer';
import { characterSceneHooks } from './characters/sceneCharacters';
import { SALON_WASH_ID, salonStations } from './content/avatarCatalog';
import { dishNames, drinks } from './content/recipes';
import { createGame, type GameController } from './game/createGame';
import { mountShell } from './ui/shell';
import './ui/styles.css';
import { COOKER_ID, createInitialWorld } from './world/initial';
import { useSalonStation } from './world/interactions';
import { loadWorld, saveWorld } from './world/persistence';
import { prepareRecipe } from './world/recipes';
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
const sceneMessage = document.createElement('p');
sceneMessage.className = 'scene-message';
sceneMessage.setAttribute('role', 'status');
shell.sceneHost.append(sceneMessage);
let dirty = false;
let lastScreen: Screen | undefined;

function showMessage(text: string, kind: 'hint' | 'success' | 'warning' = 'hint'): void {
  sceneMessage.textContent = text;
  sceneMessage.dataset.kind = kind;
  sceneMessage.hidden = !text;
}
let game: GameController | undefined;

function navigate(screen: Screen): void {
  store.update((world) => world.screen === screen ? world : { ...world, screen });
}

function persist(): void {
  if (dirty && storage) dirty = !saveWorld(storage, store.read());
}

function render(screen: Screen): void {
  shell.render(screen);
  if (screen !== lastScreen) {
    lastScreen = screen;
    if (screen === 'creator') mountCreator(shell.creatorHost, store);
    showMessage(screen === 'market'
      ? 'Toque em Personagens. Arraste os ingredientes para as mãos.'
      : screen === 'apartment'
        ? 'Ponha pão e queijo na sanduicheira e toque no botão com ondas.'
        : screen === 'salon'
          ? 'Arraste uma tinta ou ferramenta até um personagem.'
          : '');
  }
  if ((buildingIds as readonly Screen[]).includes(screen)) {
    if (!game) {
      game = createGame(shell.sceneHost, store, {
        ...characterSceneHooks(
          (id) => drawer.openExpressions(id),
          (name, food) => showMessage(`${name} ${drinks.has(food) ? 'bebeu' : 'comeu'}!`, 'success'),
        ),
        tapProp(world, id) {
          if (world.screen === 'salon') {
            const next = useSalonStation(world, id);
            if (id === SALON_WASH_ID) {
              const basin = salonStations.find((station) => station.id === SALON_WASH_ID)!;
              const occupied = Object.values(next.characters).some(({ pose, placement }) =>
                pose === basin.pose && placement.kind === 'room' && placement.building === 'salon' && placement.roomId === basin.roomId);
              showMessage(occupied ? 'Cabelo lavado!' : 'Coloque um personagem no lavatório.', occupied ? 'success' : 'hint');
            }
            return next;
          }
          if (id !== COOKER_ID) return world;
          const next = prepareRecipe(world, id);
          if (next === world) {
            showMessage('Tente pão e queijo juntos ou um ovo sozinho.', 'warning');
          } else {
            const dish = Object.values(next.items).find((item) => !Object.hasOwn(world.items, item.id));
            if (dish) showMessage(`${dishNames[dish.kind]} pronto! Arraste até a boca do personagem.`, 'success');
          }
          return next;
        },
      });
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
