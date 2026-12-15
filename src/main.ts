import { mountCreator } from './characters/creator';
import { injectCssVariables } from './style/tokens';
import { mountDrawer } from './characters/drawer';
import { characterSceneHooks } from './characters/sceneCharacters';
import { MICROWAVE_ID } from './content/activities';
import { SALON_WASH_ID, salonStations } from './content/avatarCatalog';
import { giftCatalog } from './content/gifts';
import { dishNames, drinks, recipes } from './content/recipes';
import { mountDecor } from './decor/panel';
import { createAudio } from './game/audio';
import { createGame, type GameController } from './game/createGame';
import { POST_LEVER, POST_PACKAGE } from './game/scenes/post';
import { mountShell } from './ui/shell';
import './ui/styles.css';
import { advanceGiftDay, claimGift, giftAvailable, localDay, pendingGiftPackage, reconcileGiftItems, tapGift } from './world/gifts';
import { COOKER_ID, createInitialWorld } from './world/initial';
import { activateProp, blowDry, completeTimedProps, slicePizza, useSalonStation } from './world/interactions';
import { projectDiscoveries } from './world/diagnostics';
import { loadWorldWithOutcome, saveWorldWithOutcome, WORLD_BACKUP_KEY, WORLD_QUARANTINE_KEY } from './world/persistence';
import { factoryWipeWorld, restoreWorld } from './world/restore';
import { BALLOON_BUTTON_ID, DISCOVERIES, isMascot } from './world/secrets';
import { createWorldStore } from './world/store';
import { isPlayableBuilding, type Screen, type WorldState } from './world/types';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Game root is missing');
injectCssVariables();

function getStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

const storage = getStorage();
const initial = createInitialWorld();
const loaded = storage ? loadWorldWithOutcome(storage) : { world: initial, outcome: 'reset_initial' as const };
const saved = loaded.world;
const store = createWorldStore(completeTimedProps(reconcileGiftItems({
  ...saved,
  characters: { ...initial.characters, ...saved.characters },
  items: { ...initial.items, ...saved.items },
  props: { ...initial.props, ...saved.props },
})), loaded.outcome);
const audio = createAudio();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
audio.setMuted(!store.read().soundEnabled || document.hidden);

function unlockAudio(event: Event): void {
  if (event.isTrusted) void audio.unlock();
}

document.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse') unlockAudio(event);
}, { capture: true });
document.addEventListener('pointerup', (event) => {
  if (event.pointerType !== 'mouse') unlockAudio(event);
}, { capture: true });
document.addEventListener('touchend', unlockAudio, { capture: true, passive: true });
document.addEventListener('keydown', unlockAudio, { capture: true });
document.addEventListener('click', unlockAudio, { capture: true });

const shell = mountShell(root, navigate, {
  toggleSound(event) {
    store.update((world) => ({ ...world, soundEnabled: !world.soundEnabled }));
    if (!event.isTrusted || !store.read().soundEnabled) return;
    const toggledAt = performance.now();
    void audio.unlock().then(() => {
      if (performance.now() - toggledAt < 350) audio.play('enabled');
    });
  },
  restore: () => store.update(restoreWorld),
  advanceDay: () => store.update((world) => advanceGiftDay(world)),
  factoryWipe: () => {
    store.update(factoryWipeWorld);
    if (!storage) return;
    try {
      storage.removeItem(WORLD_BACKUP_KEY);
      storage.removeItem(WORLD_QUARANTINE_KEY);
      store.recordSaveOutcome(saveWorldWithOutcome(storage, store.read()));
    } catch {
      store.recordSaveOutcome('write_failed');
    }
  },
});
const sceneMessage = document.createElement('p');
sceneMessage.className = 'scene-message sr-only';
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
let giftDayTimer: number;
let propTimer: number;
let cameraShutter: Animation | undefined;

function schedulePropTimer(): void {
  window.clearTimeout(propTimer);
  const next = Math.min(...Object.values(store.read().props).map(({ until }) => until ?? Infinity));
  if (next === Infinity) return;
  propTimer = window.setTimeout(() => {
    const previous = store.read();
    store.update(completeTimedProps);
    const current = store.read();
    if (current !== previous && current.screen === 'apartment'
      && previous.props[MICROWAVE_ID]?.mode === 1 && current.props[MICROWAVE_ID]?.mode === 2) {
      showMessage('Micro-ondas pronto!', 'success');
      audio.play('ready');
    } else if (current === previous) {
      schedulePropTimer();
    }
  }, Math.min(2_147_483_647, Math.max(0, next - Date.now())));
}

function countGiftTaps(count: number): string {
  return count === 1 ? 'Falta 1 toque para abrir a caixa.' : `Faltam ${count} toques para abrir a caixa.`;
}

function updateGiftIndicator(): void {
  shell.setGiftAvailable(giftAvailable(store.read(), localDay()));
}

function scheduleGiftDayUpdate(): void {
  window.clearTimeout(giftDayTimer);
  updateGiftIndicator();
  game?.refresh();
  const now = new Date();
  const nextDay = new Date(now);
  nextDay.setHours(24, 0, 0, 0);
  giftDayTimer = window.setTimeout(scheduleGiftDayUpdate, nextDay.getTime() - now.getTime());
}

function navigate(screen: Screen): void {
  store.update((world) => world.screen === screen ? world : { ...world, screen });
}

function persist(): void {
  if (!dirty || !storage) return;
  const outcome = saveWorldWithOutcome(storage, store.read());
  store.recordSaveOutcome(outcome);
  dirty = outcome !== 'ok';
}

function render(screen: Screen): void {
  shell.render(screen);
  shell.setUnlockProjection(projectDiscoveries(store.read()));
  shell.setDiagnostics(store.diagnostics());
  updateGiftIndicator();
  if (screen !== lastScreen) {
    lastScreen = screen;
    if (screen === 'creator') mountCreator(shell.creatorHost, store);
    const pending = screen === 'post' ? pendingGiftPackage(store.read()) : undefined;
    showMessage(pending ? countGiftTaps(pending[1].tapsRemaining) : screen === 'market'
      ? 'Toque em Personagens. Arraste os ingredientes para as mãos.'
      : screen === 'apartment'
        ? 'Ponha pão e queijo na sanduicheira e toque no botão com ondas.'
        : screen === 'salon'
          ? 'Arraste uma tinta ou ferramenta até um personagem.'
          : '');
  }
  if (isPlayableBuilding(screen)) {
    if (!game) {
      game = createGame(shell.sceneHost, store, {
        ...characterSceneHooks(
          (id) => drawer.openExpressions(id),
          (name, food) => showMessage(`${name} ${drinks.has(food) ? 'bebeu' : 'comeu'}!`, 'success'),
        ),
        tapProp(world, id) {
          if (id === POST_LEVER) {
            const pending = pendingGiftPackage(world);
            const next = claimGift(world, localDay());
            if (pending) showMessage(countGiftTaps(pending[1].tapsRemaining));
            else if (next !== world) {
              showMessage('Toque três vezes na caixa para abrir.');
              audio.play('package');
            }
            else if (giftCatalog.every((gift) => world.gifts.claimedGiftIds.includes(gift.id))) showMessage('Você já recebeu os sete presentes!');
            else showMessage('Volte amanhã para receber outro presente.');
            return next;
          }
          if (id === POST_PACKAGE) {
            const pending = pendingGiftPackage(world);
            if (!pending) return world;
            const [packageId, { giftId }] = pending;
            const next = tapGift(world, packageId);
            const { tapsRemaining } = next.gifts.packages[packageId];
            const gift = giftCatalog.find(({ id }) => id === giftId);
            if (tapsRemaining > 0) showMessage(countGiftTaps(tapsRemaining));
            else if (gift) {
              showMessage(`${gift.label} na prateleira!`, 'success');
              audio.play('package');
            }
            return next;
          }
          if (world.screen === 'salon') {
            const next = world.props[id]?.open !== undefined ? activateProp(world, id) : useSalonStation(world, id);
            if (id === SALON_WASH_ID) {
              const basin = salonStations.find((station) => station.id === SALON_WASH_ID)!;
              const occupied = Object.values(next.characters).some(({ pose, placement }) =>
                pose === basin.pose && placement.kind === 'room' && placement.building === 'salon' && placement.roomId === basin.roomId);
              showMessage(occupied ? 'Cabelo lavado!' : 'Coloque um personagem no lavatório.', occupied ? 'success' : 'hint');
            }
            return next;
          }
          const next = activateProp(world, id);
          const kind = world.props[id]?.kind;
          if (kind === 'microwave' && next !== world) {
            showMessage('Aquecendo por três segundos.');
          } else if (kind === 'restock') {
            showMessage(next === world ? 'As prateleiras estão abastecidas.' : 'Prateleiras reabastecidas!', 'success');
          } else if (kind === 'register') {
            showMessage('A esteira avançou.');
          } else if (kind === 'scanner') {
            showMessage(next === world ? 'Leve um produto até o leitor.' : 'Produto lido!', next === world ? 'hint' : 'success');
            if (next !== world) audio.play('scanner');
          } else if (kind && recipes.some(({ appliances }) => appliances.includes(kind))) {
            const dish = Object.values(next.items).find((item) => !Object.hasOwn(world.items, item.id));
            if (dish) {
              audio.play('cook');
              showMessage(dish.kind === 'clean-clothes' ? 'Roupa limpa e brilhando!'
                : dish.kind === 'pizza' ? 'Pizza pronta! Toque para fatiar.'
                  : `${dishNames[dish.kind]} pronto! Arraste até a boca do personagem.`, 'success');
            } else if (id === COOKER_ID) showMessage('Tente pão e queijo juntos ou um ovo sozinho.', 'warning');
            else if (next === world || (kind === 'oven' && next.props[id].open)) {
              showMessage('Coloque os ingredientes juntos e toque para preparar.');
            }
          }
          return next;
        },
        tapItem(world, id, supportWidth) {
          const item = world.items[id];
          if (item && isMascot(item.kind)) {
            showMessage('O mascote ficou feliz!');
            audio.play('pet');
            return world;
          }
          if (item?.kind === 'pizza') return slicePizza(world, id, supportWidth);
          if (item?.kind === 'toy-camera') {
            if (!reduceMotion.matches) {
              cameraShutter?.cancel();
              cameraShutter = shell.sceneHost.animate([
                { outline: '4px solid #fff6df', outlineOffset: '-6px' },
                { outline: '1px solid transparent', outlineOffset: '-2px' },
              ], { duration: 175, easing: 'ease-out' });
            }
            audio.play('camera');
            showMessage('Clique!');
          } else if (item?.kind === 'guitar') {
            audio.play('guitar');
            showMessage('♪ ♫');
          } else if (item?.kind === 'hair-dryer') {
            showMessage('Passe o secador no cabelo.');
            if (item.placement.kind === 'hand') return blowDry(world, item.placement.characterId);
          }
          return world;
        },
      });
      const drawer = mountDrawer(shell.sceneHost, store, game);
      mountDecor(shell.sceneHost, game, store, (editing) => {
        drawer.setEditing(editing);
        shell.sceneHost.toggleAttribute('data-decorating', editing);
      });
    }
    game.show(screen);
  } else {
    game?.hide();
  }
}

function launchConfetti(): void {
  const colors = ['#f7afcb', '#ffd372', '#8edbd0', '#b9a5e9'];
  if (reduceMotion.matches || shell.sceneHost.querySelector('.discovery-confetti')) return;
  for (let i = 0; i < 8; i++) {
    const piece = document.createElement('span');
    piece.className = 'discovery-confetti';
    piece.setAttribute('aria-hidden', 'true');
    piece.style.backgroundColor = colors[i % colors.length];
    shell.sceneHost.append(piece);
    const side = Math.cos(i * 2.4) * (63 + i * 5);
    const lift = 55 + (i % 5) * 14;
    const animation = piece.animate([
      { opacity: 0, transform: 'translate(0, 0)' },
      { opacity: 1, transform: `translate(${side / 2}px, ${-lift}px) rotate(${i * 22}deg)`, offset: 0.4 },
      { opacity: 0, transform: `translate(${side}px, 72px) rotate(${i * 44}deg)` },
    ], { duration: 740 + i * 17, easing: 'ease-out' });
    void animation.finished.then(() => piece.remove(), () => piece.remove());
  }
}

function showDiscovery(previous: WorldState, current: WorldState): void {
  const discoveries = [
    [DISCOVERIES.safe, 'Cofre aberto!'],
    [DISCOVERIES.market, 'Compartimento secreto aberto!'],
    [DISCOVERIES.salon, 'Vestido de gala encontrado!'],
    [DISCOVERIES.combo, 'Um mascote apareceu!'],
  ] as const;
  const found = discoveries.filter(([id]) => current.secrets[id] && !previous.secrets[id]);
  if (found.length) {
    showMessage(found.map(([, text]) => text).join(' '), 'success');
    if (found.some(([id]) => id === DISCOVERIES.combo)) launchConfetti();
    audio.play('discovery');
  }
  const balloons = current.props[BALLOON_BUTTON_ID]?.until;
  if (current.screen === 'market' && balloons !== undefined && balloons !== previous.props[BALLOON_BUTTON_ID]?.until) {
    showMessage('Balões!', 'success');
    audio.play('balloons');
  }
}

function showOutfitChange(previous: WorldState, current: WorldState): void {
  if (previous.items === current.items || previous.screen !== current.screen) return;
  for (const item of Object.values(current.items)) {
    const before = previous.items[item.id]?.placement;
    const after = item.placement;
    if (before?.kind === 'worn' && after.kind === 'worn'
      && before.characterId === after.characterId && before.slot === after.slot) continue;
    const worn = after.kind === 'worn' ? after : before;
    if (worn?.kind !== 'worn') continue;
    const character = current.characters[worn.characterId];
    if (character?.placement.kind !== 'room' || character.placement.building !== current.screen) continue;
    showMessage(`${character.name} mudou o visual!`, 'success');
    audio.play('outfit');
    return;
  }
}

let previousWorld = store.read();
store.subscribe((world) => {
  const previous = previousWorld;
  previousWorld = world;
  dirty = true;
  persist();
  render(world.screen);
  shell.setSoundEnabled(world.soundEnabled);
  audio.setMuted(!world.soundEnabled || document.hidden);
  schedulePropTimer();
  showOutfitChange(previous, world);
  showDiscovery(previous, world);
});

document.addEventListener('visibilitychange', () => {
  audio.setMuted(!store.read().soundEnabled || document.hidden);
  if (document.visibilityState === 'hidden') persist();
  else {
    store.update(completeTimedProps);
    scheduleGiftDayUpdate();
  }
});
window.addEventListener('pagehide', persist);

render(store.read().screen);
shell.setSoundEnabled(store.read().soundEnabled);
scheduleGiftDayUpdate();
schedulePropTimer();
