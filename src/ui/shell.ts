import type { DiagnosticsPayload, UnlockProjection } from '../world/diagnostics';
import { enabledPackBuildings } from '../world/packs';
import { playableBuildingIds, type BuildingId, type Screen } from '../world/types';
import { bindTouchAction } from './touchAction';

export interface Shell {
  readonly sceneHost: HTMLElement;
  readonly creatorHost: HTMLElement;
  render(screen: Screen): void;
  setSoundEnabled(enabled: boolean): void;
  setGiftAvailable(available: boolean): void;
  setUnlockProjection(projection: UnlockProjection): void;
  setDiagnostics(payload: DiagnosticsPayload): void;
}

interface ShellActions {
  toggleSound(event: MouseEvent): void;
  restore(): void;
  advanceDay(): void;
  factoryWipe(): void;
}

const buildings: Record<BuildingId, string> = {
  apartment: 'Home',
  market: 'Mercadinho',
  salon: 'Salão',
  post: 'Correio',
  school: 'Escola',
  care: 'Cuidados',
};

const backIcon = '<span class="back-arrow" aria-hidden="true"></span>';
const soundButton = '<button type="button" class="settings-button" data-action="sound" aria-label="Som" aria-pressed="true"><span aria-hidden="true">🔊</span></button>';
const photoButton = '<button type="button" class="settings-button" data-action="photo" aria-label="Modo foto"><span class="camera-icon" aria-hidden="true"></span></button>';
const restoreButton = '<button type="button" class="settings-button" data-action="restore" aria-label="Restaurar"><span aria-hidden="true">⟲</span></button>';
const parentalButton = '<button type="button" class="settings-button" data-action="parental" aria-label="Área dos pais"><span aria-hidden="true">🛡</span></button>';

function settingsMenu(): string {
  return `<div class="settings-menu">${soundButton}${restoreButton}${parentalButton}</div>`;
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
      <button type="button" class="play-button" data-screen="map" aria-label="Jogar">
        <span class="play-icon" aria-hidden="true"></span>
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

function mural(): string {
  const entries = [
    ['safe', 'Descoberta do cofre', '🔐'],
    ['market', 'Descoberta do mercado', '🎈'],
    ['salon', 'Descoberta do salão', '👗'],
    ['combo', 'Descoberta do controle e pizza', '🎮🍕'],
  ] as const;
  return `<div class="discovery-mural" role="group" aria-label="Mural de descobertas">${entries.map(([id, label, icon]) =>
    `<span data-discovery="${id}" data-unlocked="false" role="img" aria-label="${label}" title="${label}">${icon}</span>`).join('')}</div>`;
}

function mapScreen(): string {
  const enabled = new Set(enabledPackBuildings().map(({ id }) => id));
  const tiles = playableBuildingIds.filter((id) => enabled.has(id)).map((id) => {
    const indicator = id === 'post' ? '<span class="map-gift" aria-hidden="true" hidden>✉</span>' : '';
    return `<li><button type="button" class="map-tile" data-screen="${id}" aria-label="${buildings[id]}">${buildingArt(id)}<span>${buildings[id]}</span>${indicator}</button></li>`;
  }).join('');

  return `
    <header class="screen-header">
      <h1 tabindex="-1">Mapa do bairro</h1>
      <button type="button" class="back-button" data-screen="title" aria-label="Voltar ao início">${backIcon}</button>
    </header>
    ${mural()}
    <ul class="map-grid">${tiles}</ul>
    <button type="button" class="settings-button creator-link" data-screen="creator" aria-label="Criador"><span aria-hidden="true">✦</span></button>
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
      <h2 id="restore-heading" class="sr-only">Restaurar o mundo?</h2>
      <p id="restore-description" class="sr-only">Os cenários e objetos voltam ao lugar inicial. Seus personagens criados, presentes resgatados e ajuste de som ficam salvos.</p>
      <div class="restore-actions">
        <button type="submit" class="settings-button" value="cancel" aria-label="Cancelar" autofocus>×</button>
        <button type="submit" class="settings-button" value="restore" aria-label="Restaurar mundo">⟲</button>
      </div>
    </form>
  `;
  const parentalDialog = document.createElement('dialog');
  parentalDialog.className = 'restore-dialog parental-dialog';
  parentalDialog.setAttribute('aria-label', 'Área dos pais');
  parentalDialog.innerHTML = `
    <form class="parental-gate">
      <h2>Área dos pais</h2>
      <p>Digite o número <strong>quarenta e dois</strong>.</p>
      <label>Resposta <input name="answer" type="text" inputmode="numeric" autocomplete="off"></label>
      <button type="submit" class="settings-button">Desbloquear</button>
      <p class="parental-error" role="alert" hidden>Tente novamente.</p>
      <button type="button" class="settings-button" data-parental-close aria-label="Fechar área dos pais">×</button>
    </form>
    <section class="parental-controls" hidden>
      <h2>Área dos pais</h2>
      <button type="button" class="settings-button" data-action="advance-day">Avançar um dia</button>
      <dl class="parental-diagnostics">
        <dt>saveOutcome</dt><dd data-diagnostic="saveOutcome"></dd>
        <dt>screen</dt><dd data-diagnostic="screen"></dd>
        <dt>schemaVersion</dt><dd data-diagnostic="schemaVersion"></dd>
        <dt>dropRejectReason</dt><dd data-diagnostic="dropRejectReason"></dd>
        <dt>unlockProjection</dt><dd data-diagnostic="unlockProjection"></dd>
      </dl>
      <button type="button" class="settings-button" data-action="factory-wipe">Apagar tudo</button>
      <button type="button" class="settings-button" data-parental-close>Fechar</button>
    </section>
    <section class="wipe-first" hidden>
      <h2>Apagar todo o mundo criativo?</h2>
      <p>Restore preserves creative work. This factory wipe is different.</p>
      <button type="button" class="settings-button" data-action="wipe-first">Continuar</button>
      <button type="button" class="settings-button" data-action="wipe-cancel">Cancelar</button>
    </section>
    <section class="wipe-second" hidden>
      <h2>Tem certeza? Isso não pode ser desfeito.</h2>
      <button type="button" class="settings-button" data-action="wipe-second">Apagar definitivamente</button>
      <button type="button" class="settings-button" data-action="wipe-cancel">Cancelar</button>
    </section>
  `;
  root.replaceChildren(screenElement, restoreDialog, parentalDialog);

  const creatorHost = document.createElement('div');
  creatorHost.className = 'creator-host';
  const sceneHost = document.createElement('div');
  sceneHost.className = 'scene-host';
  const exitPhoto = document.createElement('button');
  exitPhoto.type = 'button';
  exitPhoto.className = 'settings-button photo-exit';
  exitPhoto.setAttribute('aria-label', 'Sair do modo foto');
  exitPhoto.innerHTML = '<span aria-hidden="true">×</span>';
  exitPhoto.hidden = true;
  sceneHost.append(exitPhoto);

  let latestDiagnostics: DiagnosticsPayload | undefined;

  function setPhotoMode(active: boolean): void {
    screenElement.toggleAttribute('data-photo-mode', active);
    exitPhoto.hidden = !active;
    const focusTarget = active ? exitPhoto : screenElement.querySelector<HTMLButtonElement>('[data-action="photo"]');
    focusTarget?.focus({ preventScroll: true });
  }

  function showParentalSection(selector: string): void {
    for (const section of parentalDialog.querySelectorAll<HTMLElement>(':scope > form, :scope > section')) {
      section.hidden = !section.matches(selector);
    }
    const error = parentalDialog.querySelector<HTMLElement>('.parental-error');
    if (error) error.hidden = true;
    if (latestDiagnostics) updateDiagnosticFields(latestDiagnostics);
  }

  function updateDiagnosticFields(payload: DiagnosticsPayload): void {
    const values = {
      saveOutcome: payload.saveOutcome,
      screen: payload.screen,
      schemaVersion: String(payload.schemaVersion),
      dropRejectReason: payload.dropRejectReason ?? 'null',
      unlockProjection: JSON.stringify(payload.unlockProjection),
    };
    for (const [key, value] of Object.entries(values)) {
      const field = parentalDialog.querySelector<HTMLElement>(`[data-diagnostic="${key}"]`);
      if (field) field.textContent = value;
    }
  }

  function resetParentalGate(): void {
    const input = parentalDialog.querySelector<HTMLInputElement>('input[name="answer"]');
    if (input) input.value = '';
    showParentalSection('.parental-gate');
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
    if (target?.dataset.action === 'parental') {
      resetParentalGate();
      parentalDialog.showModal();
    }
  });

  restoreDialog.addEventListener('close', () => {
    if (restoreDialog.returnValue === 'restore') actions.restore();
  });
  parentalDialog.addEventListener('close', resetParentalGate);
  parentalDialog.querySelector('.parental-gate')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = parentalDialog.querySelector<HTMLInputElement>('input[name="answer"]');
    if (input?.value.trim() === '42') showParentalSection('.parental-controls');
    else {
      const error = parentalDialog.querySelector<HTMLElement>('.parental-error');
      if (error) error.hidden = false;
      input?.select();
    }
  });
  parentalDialog.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest<HTMLButtonElement>('button')?.dataset.action;
    if (event.target.closest('[data-parental-close]')) parentalDialog.close();
    if (action === 'advance-day') {
      actions.advanceDay();
      if (latestDiagnostics) updateDiagnosticFields(latestDiagnostics);
    }
    if (action === 'factory-wipe') showParentalSection('.wipe-first');
    if (action === 'wipe-first') showParentalSection('.wipe-second');
    if (action === 'wipe-second') {
      actions.factoryWipe();
      parentalDialog.close();
    }
    if (action === 'wipe-cancel') showParentalSection('.parental-controls');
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
    setUnlockProjection(projection) {
      for (const [key, unlocked] of Object.entries(projection)) {
        const icon = screenElement.querySelector<HTMLElement>(`[data-discovery="${key}"]`);
        if (icon) icon.dataset.unlocked = String(unlocked);
      }
    },
    setDiagnostics(payload) {
      latestDiagnostics = payload;
      updateDiagnosticFields(payload);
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
      parentalDialog.close();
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
