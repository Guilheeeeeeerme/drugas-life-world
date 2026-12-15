import { avatarCatalog, type AvatarField } from '../content/avatarCatalog';
import type { WorldStore } from '../world/store';
import { expressions, type Character, type Expression, type WorldState } from '../world/types';
import { paintPreview } from './characterArt';
import { faces } from './drawer';

export type AvatarDraft = Record<AvatarField, string> & { id?: string };

const LIMIT = 4;
const fields = Object.keys(avatarCatalog) as AvatarField[];

const fieldIcons: Partial<Record<AvatarField, string>> = {
  body: '🧍', skin: '🎨', cut: '✂', fringe: '✂', hair: '🎨', eye: '👁', iris: '🎨', brow: '〰', mouth: '☺', nose: '•',
  shirt: '👕', shoes: '👟', freckles: '•', blush: '●', bandage: '🩹', hearingAid: '🦻', glasses: '👓', accessory: '🎀',
};

const categories: { label: string; icon: string; sections: [AvatarField, string][] }[] = [
  { label: 'Corpo', icon: '✦', sections: [['body', 'Idade'], ['skin', 'Pele']] },
  { label: 'Cabelo', icon: '✂', sections: [['cut', 'Corte'], ['fringe', 'Franja'], ['hair', 'Cor do cabelo']] },
  { label: 'Rosto', icon: '☺', sections: [['eye', 'Olhos'], ['iris', 'Cor dos olhos'], ['brow', 'Sobrancelhas'], ['mouth', 'Boca'], ['nose', 'Nariz']] },
  { label: 'Roupas', icon: '♧', sections: [['shirt', 'Conjuntos'], ['shoes', 'Calçados']] },
  { label: 'Detalhes', icon: '★', sections: [['freckles', 'Sardas'], ['blush', 'Blush'], ['bandage', 'Curativo'], ['hearingAid', 'Aparelho auditivo'], ['glasses', 'Óculos'], ['accessory', 'Acessórios de cabeça']] },
];

export function defaultAvatarDraft(existing?: Character): AvatarDraft {
  const choices = Object.fromEntries(fields.map((field) => {
    const option = avatarCatalog[field].find(({ value }) => value === existing?.appearance[field]);
    return [field, option?.id ?? avatarCatalog[field][0].id];
  })) as Record<AvatarField, string>;
  return existing ? { ...choices, id: existing.id } : choices;
}

function draftAppearance(input: AvatarDraft): Character['appearance'] | undefined {
  const appearance: Character['appearance'] = {};
  for (const field of fields) {
    const option = avatarCatalog[field].find(({ id }) => id === input[field]);
    if (!option) return;
    appearance[field] = option.value;
  }
  return appearance;
}

function newAvatar(id: string, name: string, appearance: Character['appearance']): Character {
  return { id, name, appearance, custom: true, placement: { kind: 'drawer' }, expression: 'smile' };
}

export function saveAvatar(world: WorldState, input: AvatarDraft): WorldState {
  const appearance = draftAppearance(input);
  if (!appearance) return world;
  if (input.id !== undefined) {
    const avatar = Object.hasOwn(world.characters, input.id) ? world.characters[input.id] : undefined;
    if (!avatar?.custom) return world;
    const nextAppearance = { ...avatar.appearance, ...appearance };
    if (avatar.appearance.cut !== appearance.cut || avatar.appearance.fringe !== appearance.fringe) {
      delete nextAppearance.style;
      delete nextAppearance.combed;
    }
    return {
      ...world,
      characters: { ...world.characters, [avatar.id]: { ...avatar, appearance: nextAppearance } },
    };
  }
  if (Object.values(world.characters).filter(({ custom }) => custom).length >= LIMIT) return world;
  let number = 1;
  while (Object.hasOwn(world.characters, 'custom-' + number)) number++;
  const id = 'custom-' + number;
  return { ...world, characters: { ...world.characters, [id]: newAvatar(id, 'Personagem ' + number, appearance) } };
}

function button(label: string): HTMLButtonElement {
  const result = document.createElement('button');
  result.type = 'button';
  result.textContent = label;
  return result;
}

function iconButton(label: string, icon: string): HTMLButtonElement {
  const result = button(icon);
  result.setAttribute('aria-label', label);
  result.title = label;
  return result;
}

export function mountCreator(host: HTMLElement, store: WorldStore): void {
  const roster = document.createElement('section');
  roster.className = 'creator-roster';
  const slots = document.createElement('div');
  slots.className = 'creator-slots';
  const add = iconButton('Novo personagem', '＋');
  roster.append(slots, add);

  const editor = document.createElement('section');
  editor.className = 'creator-editor';
  editor.hidden = true;
  const preview = document.createElement('div');
  preview.className = 'creator-preview';
  const canvas = document.createElement('canvas');
  canvas.width = 260;
  canvas.height = 278;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Prévia do personagem');
  const previewControls = document.createElement('div');
  previewControls.className = 'creator-preview-controls';
  const rotate = iconButton('Girar personagem', '↻');
  const face = iconButton('Testar expressão', faces.smile.icon);
  previewControls.append(rotate, face);
  preview.append(canvas, previewControls);

  const controls = document.createElement('div');
  controls.className = 'creator-controls';
  const tabs = document.createElement('div');
  tabs.className = 'creator-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Aparência');
  const catalog = document.createElement('div');
  catalog.className = 'creator-catalog';
  catalog.id = 'creator-options';
  catalog.setAttribute('role', 'tabpanel');
  catalog.tabIndex = 0;
  const commit = document.createElement('div');
  commit.className = 'creator-actions';
  const cancel = iconButton('Cancelar', '×');
  const save = iconButton('Concluir', '✓');
  commit.append(cancel, save);
  controls.append(tabs, catalog, commit);
  editor.append(preview, controls);
  host.replaceChildren(roster, editor);

  let draft = defaultAvatarDraft();
  let activeCategory = 0;
  let direction = 0;
  let expression: Expression = 'smile';

  function renderPreview(): void {
    face.textContent = faces[expression].icon;
    face.title = faces[expression].label;
    paintPreview(canvas, { ...newAvatar('preview', '', draftAppearance(draft)!), expression }, direction);
  }

  function renderRoster(): void {
    const avatars = Object.values(store.read().characters).filter(({ custom }) => custom);
    slots.replaceChildren();
    for (const avatar of avatars) {
      const entry = button('');
      entry.className = 'portrait-button';
      entry.setAttribute('aria-label', avatar.name);
      const portrait = document.createElement('canvas');
      portrait.width = 130;
      portrait.height = 140;
      portrait.setAttribute('aria-hidden', 'true');
      paintPreview(portrait, avatar, 0);
      entry.append(portrait, avatar.name);
      entry.addEventListener('click', () => start(avatar));
      slots.append(entry);
    }
    add.hidden = avatars.length >= LIMIT;
  }

  function setCategory(index: number, focus = false): void {
    activeCategory = index;
    tabButtons.forEach((tab, tabIndex) => {
      tab.setAttribute('aria-selected', String(tabIndex === index));
      tab.tabIndex = tabIndex === index ? 0 : -1;
    });
    const tab = tabButtons[index];
    catalog.setAttribute('aria-labelledby', tab.id);
    catalog.replaceChildren();
    catalog.scrollTop = 0;
    for (const [field, title] of categories[index].sections) {
      const group = document.createElement('fieldset');
      const heading = document.createElement('legend');
      heading.className = 'sr-only';
      heading.textContent = title;
      const options = document.createElement('div');
      options.className = 'creator-options';
      group.append(heading, options);
      for (const option of avatarCatalog[field]) {
        const choice = button(option.label);
        choice.className = 'icon-choice';
        choice.dataset.icon = fieldIcons[field] ?? '✦';
        choice.setAttribute('aria-label', option.label);
        choice.setAttribute('aria-pressed', String(draft[field] === option.id));
        if (option.swatch) {
          const swatch = document.createElement('span');
          swatch.className = 'creator-swatch';
          swatch.style.backgroundColor = '#' + option.swatch;
          swatch.setAttribute('aria-hidden', 'true');
          choice.prepend(swatch);
        }
        choice.addEventListener('click', () => {
          draft[field] = option.id;
          options.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
          choice.setAttribute('aria-pressed', 'true');
          renderPreview();
        });
        options.append(choice);
      }
      catalog.append(group);
    }
    if (focus) tab.focus();
  }

  const tabButtons = categories.map(({ label, icon }, index) => {
    const tab = button(label);
    tab.setAttribute('aria-label', label);
    const symbol = document.createElement('span');
    symbol.textContent = icon;
    symbol.setAttribute('aria-hidden', 'true');
    tab.prepend(symbol);
    tab.id = 'creator-tab-' + index;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', catalog.id);
    tab.addEventListener('click', () => setCategory(index));
    tabs.append(tab);
    return tab;
  });

  tabs.addEventListener('keydown', (event) => {
    const last = categories.length - 1;
    const destination = {
      ArrowRight: (activeCategory + 1) % categories.length,
      ArrowLeft: (activeCategory + last) % categories.length,
      Home: 0,
      End: last,
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    setCategory(destination, true);
  });

  function start(avatar?: Character): void {
    draft = defaultAvatarDraft(avatar);
    expression = avatar?.expression ?? 'smile';
    direction = 0;
    roster.hidden = true;
    editor.hidden = false;
    setCategory(0, true);
    renderPreview();
  }

  add.addEventListener('click', () => start());
  rotate.addEventListener('click', () => {
    direction = (direction + 1) % 4;
    renderPreview();
  });
  face.addEventListener('click', () => {
    expression = expressions[(expressions.indexOf(expression) + 1) % expressions.length];
    renderPreview();
  });
  cancel.addEventListener('click', () => {
    editor.hidden = true;
    roster.hidden = false;
    const previous = draft.id ? store.read().characters[draft.id] : undefined;
    const previousButton = [...slots.querySelectorAll('button')].find((entry) => entry.textContent === previous?.name);
    (previousButton ?? add).focus();
  });
  save.addEventListener('click', () => {
    store.update((world) => {
      const saved = saveAvatar(world, draft);
      return saved === world ? world : { ...saved, screen: 'map' };
    });
  });
  renderRoster();
}
