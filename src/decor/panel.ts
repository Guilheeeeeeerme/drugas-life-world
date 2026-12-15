import { decorCatalog, decorShapes, decorTabs, findDecor, type DecorTab } from '../content/decorCatalog';
import type { GameController } from '../game/createGame';
import { bindTouchAction } from '../ui/touchAction';
import { decorKey } from '../world/packs';
import type { WorldStore } from '../world/store';
import { activeApartmentRooms, apartmentRooms, editRoom, type RoomEdit } from './editor';

function button(label: string, handler: () => void): HTMLButtonElement {
  const action = document.createElement('button');
  action.type = 'button';
  action.textContent = label;
  action.addEventListener('click', handler);
  bindTouchAction(action, handler);
  return action;
}

export function mountDecor(host: HTMLElement, game: GameController, store: WorldStore, onEdit: (active: boolean) => void) {
  let roomId = apartmentRooms[0].id;
  let selected: string | undefined;
  let tab: DecorTab = 'walls';
  let active = false;
  const panel = document.createElement('section');
  panel.className = 'decor-panel';
  panel.setAttribute('aria-label', 'Decoração do apartamento');
  const roomBar = document.createElement('div');
  roomBar.className = 'decor-row';
  roomBar.setAttribute('role', 'group');
  roomBar.setAttribute('aria-label', 'Cômodo para decorar');
  const tabBar = document.createElement('div');
  tabBar.className = 'decor-row';
  tabBar.setAttribute('role', 'tablist');
  tabBar.setAttribute('aria-label', 'Catálogo de decoração');
  const options = document.createElement('div');
  options.className = 'decor-row decor-options';
  options.id = 'decor-catalog';
  options.setAttribute('role', 'tabpanel');
  options.tabIndex = 0;
  const controls = document.createElement('div');
  controls.className = 'decor-row';

  function apply(edit: RoomEdit): void {
    store.update((world) => editRoom(world, roomId, edit));
  }

  const roomButtons = apartmentRooms.map((room) => {
    const action = button(room.icon, () => {
      roomId = room.id;
      selected = undefined;
      game.focusRoom(room.id);
      game.refresh();
      renderSelection();
    });
    action.setAttribute('aria-label', room.name);
    action.title = room.name;
    return action;
  });
  const tabButtons = decorTabs.map(({ id, name }) => {
    const element = button(name, () => { tab = id; renderCatalog(); });
    element.className = 'icon-choice';
    element.dataset.icon = ({ walls: '▨', floors: '▧', seats: '🛋️', tables: '▤', storage: '🚪', electronics: '📺', accents: '✦' } as const)[id];
    element.setAttribute('aria-label', name);
    element.id = 'decor-tab-' + id;
    element.setAttribute('role', 'tab');
    element.setAttribute('aria-controls', options.id);
    return element;
  });
  const furnitureList = document.createElement('select');
  furnitureList.setAttribute('aria-label', 'Móvel selecionado');
  furnitureList.addEventListener('change', () => {
    selected = furnitureList.value || undefined;
    renderSelection();
    game.refresh();
  });
  const mirror = button('⇋', () => {
    if (selected) apply({ kind: 'mirror', id: selected });
  });
  mirror.setAttribute('aria-label', 'Espelhar móvel');
  const remove = button('🗑', () => {
    const id = selected;
    selected = undefined;
    if (id) apply({ kind: 'remove', id });
  });
  remove.setAttribute('aria-label', 'Remover móvel');
  const exit = button('✓', () => setActive(false));
  exit.setAttribute('aria-label', 'Concluir decoração');
  const enter = button('🛋️', () => setActive(true));
  enter.setAttribute('aria-label', 'Decorar');
  enter.className = 'decor-enter';
  enter.setAttribute('aria-expanded', 'false');
  panel.hidden = true;

  function renderSelection(): void {
    const activeRooms = activeApartmentRooms(store.read());
    if (!activeRooms.some(({ id }) => id === roomId)) {
      roomId = activeRooms[0].id;
      selected = undefined;
    }
    const room = store.read().decor[decorKey('apartment', roomId)];
    const furniture = Object.entries(room?.furniture ?? {});
    if (!furniture.some(([id]) => id === selected)) selected = undefined;
    const empty = new Option('Selecionar móvel', '');
    furnitureList.replaceChildren(empty, ...furniture.map(([id, item]) => new Option(findDecor(item.catalogId)?.name ?? id, id)));
    furnitureList.value = selected ?? '';
    furnitureList.disabled = !furniture.length;
    const item = selected ? room?.furniture[selected] : undefined;
    mirror.disabled = !item;
    mirror.setAttribute('aria-pressed', String(Boolean(item?.mirrored)));
    remove.disabled = !item;
    for (const [index, action] of roomButtons.entries()) {
      action.hidden = !activeRooms.some(({ id }) => id === apartmentRooms[index].id);
      action.setAttribute('aria-pressed', String(apartmentRooms[index].id === roomId));
    }
    for (const action of options.querySelectorAll('button[data-finish]')) {
      action.setAttribute('aria-pressed', String(action.getAttribute('data-finish') === room?.wallId || action.getAttribute('data-finish') === room?.floorId));
    }
  }

  function renderCatalog(): void {
    const selectedIndex = decorTabs.findIndex(({ id }) => id === tab);
    options.setAttribute('aria-labelledby', tabButtons[selectedIndex].id);
    for (const [index, action] of tabButtons.entries()) {
      action.setAttribute('aria-selected', String(index === selectedIndex));
      action.tabIndex = index === selectedIndex ? 0 : -1;
    }
    options.replaceChildren(...decorCatalog.filter((entry) => entry.tab === tab).map((entry) => {
      const action = button(entry.name, () => {
        if (entry.shape === 'wall' || entry.shape === 'floor') {
          apply({ kind: entry.shape, catalogId: entry.id });
        } else {
          const id = 'decor-' + (globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2));
          selected = id;
          apply({ kind: 'add', id, catalogId: entry.id });
        }
      });
      action.className = 'icon-choice';
      action.dataset.icon = decorShapes[entry.shape][2];
      action.setAttribute('aria-label', entry.name);
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = decorShapes[entry.shape][2];
      icon.style.backgroundColor = '#' + entry.color.toString(16).padStart(6, '0');
      action.prepend(icon);
      if (entry.shape === 'wall' || entry.shape === 'floor') action.dataset.finish = entry.id;
      return action;
    }));
    options.scrollLeft = 0;
    renderSelection();
  }

  function setActive(editing: boolean): void {
    if (active === editing) return;
    active = editing;
    roomId = editing ? game.currentRoom()?.id ?? roomId : roomId;
    selected = undefined;
    panel.hidden = !editing;
    enter.hidden = editing || store.read().screen !== 'apartment';
    enter.setAttribute('aria-expanded', String(editing));
    onEdit(editing);
    game.setDecorating(editing ? {
      selected: () => selected,
      panTo(room) {
        if (room === roomId) return;
        roomId = room;
        selected = undefined;
        renderSelection();
        game.refresh();
      },
      select(room, id) {
        roomId = room;
        selected = id;
        renderSelection();
        game.refresh();
      },
      move(room, id, point) {
        roomId = room;
        apply({ kind: 'move', id, ...point });
      },
    } : undefined);
    if (editing) {
      renderCatalog();
      exit.focus({ preventScroll: true });
    } else if (!enter.hidden) {
      enter.focus({ preventScroll: true });
    }
  }

  tabBar.addEventListener('keydown', (event) => {
    const index = tabButtons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const length = tabButtons.length;
    const next = ({ ArrowRight: (index + 1) % length, ArrowLeft: (index + length - 1) % length,
      Home: 0, End: length - 1 } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tab = decorTabs[next].id;
    renderCatalog();
    tabButtons[next].focus();
  });

  roomBar.append(...roomButtons, exit);
  tabBar.append(...tabButtons);
  controls.append(furnitureList, mirror, remove);
  panel.append(roomBar, tabBar, options, controls);
  host.append(enter, panel);

  const render = () => {
    const apartment = store.read().screen === 'apartment';
    if (!apartment) setActive(false);
    enter.hidden = !apartment || active;
    if (active) renderSelection();
  };
  store.subscribe(render);
  render();
}
