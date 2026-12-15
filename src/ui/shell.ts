import { playableBuildingIds, type BuildingId, type Screen } from '../world/types';
import { bindTouchAction } from './touchAction';

export interface Shell {
  readonly sceneHost: HTMLElement;
  readonly creatorHost: HTMLElement;
  render(screen: Screen): void;
  setSoundEnabled(enabled: boolean): void;
  setGiftAvailable(available: boolean): void;
}

interface ShellActions {
  toggleSound(event: MouseEvent): void;
  restore(): void;
}

const buildings: Record<BuildingId, string> = {
  apartment: 'Apartamento',
  market: 'Mercadinho',
  salon: 'Salão',
  post: 'Correio',
  school: 'Escola',
  care: 'Cuidados',
};

const backIcon = '<span class="back-arrow" aria-hidden="true"></span>';
const soundButton = '<button type="button" class="settings-button" data-action="sound" aria-label="Som" aria-pressed="true"><span aria-hidden="true">🔊</span></button>';
const photoButton = '<button type="button" class="settings-button" data-action="photo" aria-label="Modo foto"><span class="camera-icon" aria-hidden="true"></span></button>';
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
  const tiles = playableBuildingIds.map((id) => {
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

function sceneScreen(name: string, showPhoto = false): string {
  return `
    <header class="screen-header">
      <h1 tabindex="-1">${name}</h1>
      <button type="button" class="back-button" data-screen="map" aria-label="Voltar ao mapa">${backIcon}</button>
      ${showPhoto ? photoButton : ''}
      ${soundButton}
    </header>
  `;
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
  const exitPhoto = document.createElement('button');
  exitPhoto.type = 'button';
  exitPhoto.className = 'settings-button photo-exit';
  exitPhoto.textContent = 'Sair do modo foto';
  exitPhoto.hidden = true;
  sceneHost.append(exitPhoto);

  function setPhotoMode(active: boolean): void {
    screenElement.toggleAttribute('data-photo-mode', active);
    exitPhoto.hidden = !active;
    const focusTarget = active ? exitPhoto : screenElement.querySelector<HTMLButtonElement>('[data-action="photo"]');
    focusTarget?.focus({ preventScroll: true });
  }

  exitPhoto.addEventListener('click', () => setPhotoMode(false));
  bindTouchAction(exitPhoto, () => setPhotoMode(false));
  screenElement.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || exitPhoto.hidden) return;
    event.preventDefault();
    setPhotoMode(false);
  });

  screenElement.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLButtonElement>('button');
    const destination = target?.dataset.screen as Screen | undefined;
    if (destination) navigate(destination);
    if (target?.dataset.action === 'sound') actions.toggleSound(event);
    if (target?.dataset.action === 'photo') setPhotoMode(true);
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
      screenElement.removeAttribute('data-photo-mode');
      exitPhoto.hidden = true;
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
        screenElement.innerHTML = sceneScreen(buildings[screen], true);
        screenElement.append(sceneHost);
        const back = screenElement.querySelector<HTMLButtonElement>('.back-button');
        if (back) bindTouchAction(back, () => navigate('map'));
        const photo = screenElement.querySelector<HTMLButtonElement>('[data-action="photo"]');
        if (photo) bindTouchAction(photo, () => setPhotoMode(true));
      }

      if (previousScreen) screenElement.querySelector('h1')?.focus({ preventScroll: true });
    },
  };
}
