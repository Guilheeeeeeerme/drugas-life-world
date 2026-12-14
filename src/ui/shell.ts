import type { BuildingId, Screen } from '../world/types';

export interface Shell {
  readonly sceneHost: HTMLElement;
  render(screen: Screen): void;
}

const buildings: Record<BuildingId, { name: string; available: boolean }> = {
  apartment: { name: 'Apartamento', available: true },
  market: { name: 'Mercadinho', available: true },
  salon: { name: 'Salão', available: false },
  post: { name: 'Correio', available: false },
};

const backIcon = '<span class="back-arrow" aria-hidden="true"></span>';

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
    const { name, available } = buildings[id];
    const control = available
      ? `<button type="button" class="map-tile" data-screen="${id}">${buildingArt(id)}<span>${name}</span></button>`
      : `<div class="map-tile map-tile--locked">${buildingArt(id)}<span>${name}</span><small>Em breve</small></div>`;
    return `<li>${control}</li>`;
  }).join('');

  return `
    <header class="screen-header">
      <button type="button" class="back-button" data-screen="title" aria-label="Voltar ao início">${backIcon}</button>
      <h1 tabindex="-1">Mapa do bairro</h1>
    </header>
    <ul class="map-grid">${tiles}</ul>
  `;
}

function sceneScreen(name: string): string {
  return `
    <header class="screen-header">
      <button type="button" class="back-button" data-screen="map" aria-label="Voltar ao mapa">${backIcon}</button>
      <h1 tabindex="-1">${name}</h1>
    </header>
  `;
}

export function mountShell(root: HTMLElement, navigate: (screen: Screen) => void): Shell {
  const screenElement = document.createElement('main');
  root.replaceChildren(screenElement);

  const sceneHost = document.createElement('div');
  sceneHost.className = 'scene-host';

  screenElement.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLButtonElement>('button[data-screen]');
    const destination = target?.dataset.screen as Screen | undefined;
    if (destination) navigate(destination);
  });

  return {
    sceneHost,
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
      } else {
        screenElement.innerHTML = sceneScreen(buildings[screen].name);
        screenElement.append(sceneHost);
      }

      if (previousScreen) screenElement.querySelector('h1')?.focus({ preventScroll: true });
    },
  };
}
