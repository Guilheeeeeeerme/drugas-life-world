import { expect, test, type Page } from '@playwright/test';
import { editRoom } from '../../src/decor/editor';
import { claimGift, tapGift } from '../../src/world/gifts';
import { createInitialWorld } from '../../src/world/initial';
import { DISCOVERIES } from '../../src/world/secrets';
import { WORLD_BACKUP_KEY, WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, timezoneId: 'America/Sao_Paulo' });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const world = (page: Page): Promise<WorldState> =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);

async function seed(page: Page, state: WorldState): Promise<void> {
  await page.addInitScript(({ key, state }) => {
    localStorage.setItem(key, JSON.stringify({ schemaVersion: 2, world: state }));
  }, { key: WORLD_SAVE_KEY, state });
}

test('parental gate advances the gift day, shows local diagnostics, and double-confirms wipe', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-15T02:45:00Z'));
  let state: WorldState = { ...createInitialWorld(), screen: 'map', soundEnabled: false };
  state = claimGift(state, '2026-12-14');
  state = tapGift(tapGift(tapGift(state, 'post-package-handheld-console'), 'post-package-handheld-console'), 'post-package-handheld-console');
  state.secrets[DISCOVERIES.safe] = true;
  state = editRoom(state, 'bedroom_main', { kind: 'add', id: 'parental-bed', catalogId: 'rose-bed' });
  await seed(page, state);
  await page.goto('./');
  const post = button(page, 'Correio');
  await expect(post).toHaveAccessibleDescription('');

  await button(page, 'Área dos pais').tap();
  await page.getByLabel('Resposta').fill('41');
  await button(page, 'Desbloquear').tap();
  await expect(page.getByText('Tente novamente.')).toBeVisible();
  await expect(button(page, 'Avançar um dia')).toHaveCount(0);
  await expect(page.getByText('saveOutcome')).toBeHidden();

  await page.getByLabel('Resposta').fill('42');
  await button(page, 'Desbloquear').tap();
  await expect(button(page, 'Avançar um dia')).toBeVisible();
  await expect(page.getByText('saveOutcome')).toBeVisible();
  await expect(page.getByText('schemaVersion')).toBeVisible();
  await expect(page.getByText('dropRejectReason')).toBeVisible();
  await button(page, 'Avançar um dia').tap();
  await expect(post).toHaveAccessibleDescription('Presente disponível');
  expect((await world(page)).gifts.dayOffset).toBe(1);

  await button(page, 'Apagar tudo').tap();
  await expect(button(page, 'Continuar')).toBeVisible();
  await button(page, 'Continuar').tap();
  await expect(button(page, 'Apagar definitivamente')).toBeVisible();
  await button(page, 'Apagar definitivamente').tap();
  const wiped = await world(page);
  expect(wiped.gifts.claimedGiftIds).toEqual([]);
  expect(wiped.gifts.dayOffset).toBe(0);
  expect(wiped.secrets).toEqual({});
  expect(wiped.decor).toEqual({});
  expect(wiped.soundEnabled).toBe(false);
  const backup = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_BACKUP_KEY);
  expect(backup.gifts.claimedGiftIds).toEqual([]);
  expect(backup.soundEnabled).toBe(false);
});

test('mural and Restore keep the four discoveries and creative work with icon-only confirmation', async ({ page }) => {
  let state: WorldState = {
    ...createInitialWorld(), screen: 'map', soundEnabled: false,
    secrets: Object.fromEntries(Object.values(DISCOVERIES).map((id) => [id, true])),
  };
  state = editRoom(state, 'bedroom_main', { kind: 'add', id: 'restore-bed', catalogId: 'rose-bed' });
  await seed(page, state);
  await page.goto('./');

  const mural = page.locator('.discovery-mural [data-discovery]');
  await expect(mural).toHaveCount(4);
  await expect(page.locator('.discovery-mural [data-unlocked="true"]')).toHaveCount(4);
  await expect(page.locator('.map-tile')).toHaveCount(6);
  for (const name of ['Praia', 'Costa', 'Campo', 'Countryside']) await expect(button(page, name)).toHaveCount(0);

  await button(page, 'Restaurar').tap();
  const dialog = page.getByRole('dialog', { name: 'Restaurar o mundo?' });
  await expect(dialog.locator('h2')).toHaveClass(/sr-only/);
  await expect(dialog.locator('p')).toHaveClass(/sr-only/);
  await button(page, 'Restaurar mundo').tap();
  const restored = await world(page);
  expect(restored.secrets).toEqual(state.secrets);
  expect(restored.decor).toEqual(state.decor);
  expect(restored.soundEnabled).toBe(false);
  await expect(page.locator('.discovery-mural [data-unlocked="true"]')).toHaveCount(4);

  await button(page, 'Home').tap();
  await expect(page.locator('.scene-message')).toHaveClass(/sr-only/);
  await expect(page.locator('.scene-room-nav button').first()).not.toHaveText(/\p{L}/u);
});
