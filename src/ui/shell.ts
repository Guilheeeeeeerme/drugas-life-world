import type { BuildingId, Screen } from '../world/types';

export interface Shell {
  readonly sceneHost: HTMLElement;
  readonly creatorHost: HTMLElement;
  render(screen: Screen): void;
  setSoundEnabled(enabled: boolean): void;
  setGiftAvailable(available: boolean): void;
}

interface ShellActions {
  toggleSound(): void;
  restore(): void;
}

const buildings: Record<BuildingId, string> = {
  apartment: 'Apartamento',
  market: 'Mercadinho',
  salon: 'Salão',
  post: 'Correio',
};

const backIcon = '<span class="back-arrow" aria-hidden="true"></span>';
const soundButton = '<button type="button" class="settings-button" data-action="sound" aria-label="Som" aria-pressed="true"><span aria-hidden="true">🔊</span></button>';
const restoreButton = '<button type="button" class="settings-button" data-action="restore"><span aria-hidden="true">⟲</span> Restaurar</button>';

function settingsMenu(): string {
  return `<div class="settings-menu">${soundButton}${restoreButton}</div>`;
}

function buildingArt(building: BuildingId): string {
  return `<span class="building building--${building}" aria-hidden="true">
    <span class="building-shade"></span>
    <span class="building-roof"></span>
    <span class="building-window"></span>
    <span class="building-door"></span>
  </span>`;
}

function titleScreen(): string {
  return `
    <div class="title-copy">
      <h1 tabindex="-1">Drugas<br><span>Life World</span></h1>
      <button type="button" class="play-button" data-screen="map">
        <span class="play-icon" aria-hidden="true"></span>Jogar
      </button>
      ${settingsMenu()}
    </div>
    <div class="neighborhood" aria-hidden="true">
      <span class="sun"></span>
      <span class="cloud cloud--left"></span>
      <span class="cloud cloud--right"></span>
      <div class="neighborhood-houses">
        ${buildingArt('market')}
        ${buildingArt('apartment')}
      </div>
      <span class="path"></span>
      <div class="neighbors">
        <span class="neighbor neighbor--one"><span></span></span>
        <span class="neighbor neighbor--two"><span></span></span>
      </div>
    </div>
  `;
}

function mapScreen(): string {
  const tiles = (Object.keys(buildings) as BuildingId[]).map((id) => {
    const indicator = id === 'post' ? '<span class="map-gift" aria-hidden="true" hidden>✉</span>' : '';
    return `<li><button type="button" class="map-tile" data-screen="${id}">${buildingArt(id)}<span>${buildings[id]}</span>${indicator}</button></li>`;
  }).join('');

  return `
    <header class="screen-header">
      <h1 tabindex="-1">Mapa do bairro</h1>
      <button type="button" class="back-button" data-screen="title" aria-label="Voltar ao início">${backIcon}</button>
    </header>
    <ul class="map-grid">${tiles}</ul>
    <button type="button" class="settings-button creator-link" data-screen="creator"><span aria-hidden="true">✦</span> Criador</button>
    ${settingsMenu()}
  `;
}

function sceneScreen(name: string): string {
  return `
    <header class="screen-header">
      <h1 tabindex="-1">${name}</h1>
      <button type="button" class="back-button" data-screen="map" aria-label="Voltar ao mapa">${backIcon}</button>
      ${soundButton}
    </header>
  `;
}

function bindTouchBack(button: HTMLButtonElement, navigate: (screen: Screen) => void): void {
  let start: Touch | undefined;
  const moved = (touch: Touch) =>
    start && Math.hypot(touch.clientX - start.clientX, touch.clientY - start.clientY) >= 7;

  button.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.changedTouches[0] : undefined;
  }, { passive: true });
  button.addEventListener('touchmove', (event) => {
    const touch = [...event.changedTouches].find(({ identifier }) => identifier === start?.identifier);
    if (touch && moved(touch)) start = undefined;
  }, { passive: true });
  button.addEventListener('touchcancel', () => { start = undefined; }, { passive: true });
  button.addEventListener('touchend', (event) => {
    // Chromium can omit the click after a canvas drag. Own the touch tap before the browser sends mouse events.
    event.preventDefault();
    const touch = [...event.changedTouches].find(({ identifier }) => identifier === start?.identifier);
    const isTap = !event.touches.length && touch && !moved(touch)
      && button.contains(document.elementFromPoint(touch.clientX, touch.clientY));
    start = undefined;
    if (isTap) navigate('map');
  }, { passive: false });
}

export function mountShell(root: HTMLElement, navigate: (screen: Screen) => void, actions: ShellActions): Shell {
  const screenElement = document.createElement('main');
  const restoreDialog = document.createElement('dialog');
  restoreDialog.className = 'restore-dialog';
  restoreDialog.setAttribute('aria-labelledby', 'restore-heading');
  restoreDialog.setAttribute('aria-describedby', 'restore-description');
  restoreDialog.innerHTML = `
    <form method="dialog">
      <h2 id="restore-heading">Restaurar o mundo?</h2>
      <p id="restore-description">Os cenários e objetos voltam ao lugar inicial. Seus personagens criados, presentes resgatados e ajuste de som ficam salvos.</p>
      <div class="restore-actions">
        <button type="submit" class="settings-button" value="cancel" autofocus>Cancelar</button>
        <button type="submit" class="settings-button" value="restore">Restaurar mundo</button>
      </div>
    </form>
  `;
  root.replaceChildren(screenElement, restoreDialog);

  const creatorHost = document.createElement('div');
  creatorHost.className = 'creator-host';
  const sceneHost = document.createElement('div');
  sceneHost.className = 'scene-host';

  screenElement.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLButtonElement>('button');
    const destination = target?.dataset.screen as Screen | undefined;
    if (destination) navigate(destination);
    if (target?.dataset.action === 'sound') actions.toggleSound();
    if (target?.dataset.action === 'restore') {
      restoreDialog.returnValue = '';
      restoreDialog.showModal();
    }
  });

  restoreDialog.addEventListener('close', () => {
    if (restoreDialog.returnValue === 'restore') actions.restore();
  });

  return {
    sceneHost,
    creatorHost,
    setGiftAvailable(available) {
      const post = screenElement.querySelector('[data-screen="post"]');
      const indicator = post?.querySelector<HTMLElement>('.map-gift');
      if (!post || !indicator) return;
      indicator.hidden = !available;
      if (available) post.setAttribute('aria-description', 'Presente disponível');
      else post.removeAttribute('aria-description');
    },
    setSoundEnabled(enabled) {
      const button = screenElement.querySelector<HTMLButtonElement>('[data-action="sound"]');
      const pressed = String(enabled);
      if (!button || button.getAttribute('aria-pressed') === pressed) return;
      button.setAttribute('aria-pressed', pressed);
      const icon = button.querySelector('span');
      if (icon) icon.textContent = enabled ? '🔊' : '🔇';
    },
    render(screen) {
      const previousScreen = screenElement.dataset.screen;
      if (previousScreen === screen) return;
      screenElement.className = 'screen';
      screenElement.dataset.screen = screen;

      if (screen === 'title') {
        screenElement.innerHTML = titleScreen();
      } else if (screen === 'map') {
        screenElement.innerHTML = mapScreen();
      } else if (screen === 'creator') {
        screenElement.innerHTML = sceneScreen('Criador');
        screenElement.append(creatorHost);
      } else {
        screenElement.innerHTML = sceneScreen(buildings[screen]);
        screenElement.append(sceneHost);
        const back = screenElement.querySelector<HTMLButtonElement>('.back-button');
        if (back) bindTouchBack(back, navigate);
      }

      if (previousScreen) screenElement.querySelector('h1')?.focus({ preventScroll: true });
    },
  };
}
