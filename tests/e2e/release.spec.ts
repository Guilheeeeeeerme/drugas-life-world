import { expect, test, type Page } from '@playwright/test';
import { sceneViewport } from '../../src/game/camera';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import fixture from '../fixtures/first-playtest-cooked.json' with { type: 'json' };

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const buildings = ['Home', 'Mercadinho', 'Salão', 'Correio', 'Escola', 'Cuidados'];
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function trackAudio(page: Page, resumeDelay = 0) {
  await page.addInitScript((resumeDelay) => {
    const counts = document.createElement('meta');
    counts.id = 'audio-counts';
    const appendCounts = () => document.head.append(counts);
    document.addEventListener('DOMContentLoaded', appendCounts, { once: true });
    counts.dataset.contexts = '0';
    counts.dataset.notes = '0';
    const Audio = window.AudioContext;
    counts.dataset.supported = String(typeof Audio === 'function');
    if (!Audio) return;

    window.AudioContext = class extends Audio {
      private pendingResume = resumeDelay > 0;
      private updateState = () => { counts.dataset.state = this.state; };

      constructor() {
        super();
        counts.dataset.contexts = String(Number(counts.dataset.contexts) + 1);
        this.updateState();
        this.addEventListener('statechange', this.updateState);
      }
      get state(): AudioContextState {
        return this.pendingResume ? 'suspended' : super.state;
      }
      async resume() {
        await Promise.all([
          super.resume(),
          new Promise<void>((resolve) => setTimeout(resolve, resumeDelay)),
        ]);
        this.pendingResume = false;
        this.updateState();
      }
      createOscillator() {
        counts.dataset.notes = String(Number(counts.dataset.notes) + 1);
        return super.createOscillator();
      }
    };
  }, resumeDelay);
  return page.locator('#audio-counts');
}

test('mute_persists_after_reload', async ({ page }) => {
  const counts = await trackAudio(page);
  await page.goto('./');
  const sound = button(page, 'Som');
  await expect(counts).toHaveAttribute('data-contexts', '0');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(counts).toHaveAttribute('data-contexts', '0');
  await button(page, 'Jogar').tap();
  await button(page, 'Correio').tap();
  await button(page, 'Puxar alavanca').press('Enter');
  await expect(counts).toHaveAttribute('data-contexts', '0');
  await expect(counts).toHaveAttribute('data-notes', '0');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  if (await counts.getAttribute('data-supported') === 'true') {
    await expect(counts).toHaveAttribute('data-contexts', '1');
    await expect.poll(async () => Number(await counts.getAttribute('data-notes'))).toBeGreaterThan(0);
  }
  await page.reload();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await expect(counts).toHaveAttribute('data-contexts', '0');
  await expect(counts).toHaveAttribute('data-notes', '0');
});

test('plays_package_cue_on_first_touch_after_direct_resume', async ({ page }) => {
  const counts = await trackAudio(page, 100);
  await page.addInitScript(({ key, save }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
  }, { key: WORLD_SAVE_KEY, save: { ...fixture, world: { ...fixture.world, screen: 'post' } } });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Correio', exact: true })).toBeVisible();
  const canvas = page.locator('.scene-stage canvas');
  await expect(canvas).toBeVisible();
  const bounds = (await canvas.boundingBox())!;
  const { scale, offsetX, offsetY } = sceneViewport(bounds.width, bounds.height, 360);
  await expect(counts).toHaveAttribute('data-contexts', '0');
  await expect(counts).toHaveAttribute('data-notes', '0');

  await page.touchscreen.tap(
    Math.round(bounds.x + offsetX + 300 * scale),
    Math.round(bounds.y + offsetY + 252 * scale),
  );
  await expect(page.getByRole('status')).toHaveText('Toque três vezes na caixa para abrir.');
  if (await counts.getAttribute('data-supported') === 'true') {
    await expect(counts).toHaveAttribute('data-contexts', '1');
    await expect(counts).toHaveAttribute('data-state', 'running');
    await expect(counts).toHaveAttribute('data-notes', '3');
  }
});

test('photo_mode_can_always_exit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await button(page, 'Jogar').tap();
  await button(page, 'Home').tap();
  const enter = button(page, 'Modo foto');
  const exit = button(page, 'Sair do modo foto');
  const drawer = button(page, 'Gaveta de personagens');
  await expect(drawer).toBeVisible();
  await expect(page.locator('.scene-host')).toHaveCSS('animation-name', 'none');
  await enter.tap();
  await expect(drawer).toBeHidden();
  await expect(button(page, 'Voltar ao mapa')).toBeHidden();
  await expect(page.locator('.scene-stage canvas')).toBeVisible();
  await expect(exit).toBeFocused();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(exit).toBeInViewport();
  const bounds = (await exit.boundingBox())!;
  expect(bounds.width).toBeGreaterThanOrEqual(44);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  await exit.tap();
  await expect(drawer).toBeVisible();
  await expect(enter).toBeFocused();
  await enter.press('Enter');
  await page.keyboard.press('Escape');
  await expect(enter).toBeFocused();
  await enter.tap();
  await page.reload();
  await expect(exit).toBeHidden();
  await expect(drawer).toBeVisible();
  await button(page, 'Voltar ao mapa').tap();
  await button(page, 'Salão').tap();
  await expect(enter).toBeVisible();
});

test('all_city_buildings_open_without_missing_assets', async ({ page }) => {
  const failures: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', (request) => failures.push(request.url()));
  page.on('pageerror', (error) => failures.push(error.message));

  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.goto('./');
    expect(new URL(page.url()).pathname).toBe('/drugas-life-world/');
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    const home = button(page, 'Voltar ao início');
    if (await home.isVisible()) await home.tap();
    expect(await fits()).toBe(true);
    await button(page, 'Jogar').tap();
    for (const building of buildings) {
      expect(await fits()).toBe(true);
      await button(page, building).tap();
      await expect(page.getByRole('heading', { name: building, exact: true })).toBeVisible();
      await expect(page.locator('.scene-stage canvas')).toBeVisible();
      expect(await fits()).toBe(true);
      await button(page, 'Voltar ao mapa').tap();
    }
  }
  expect(failures).toEqual([]);
  await button(page, 'Voltar ao início').tap();
  await button(page, 'Jogar').tap();
  await expect(page.locator('.map-tile')).toHaveCount(6);
  await expect(page.locator('[data-screen="coast"], [data-screen="countryside"]')).toHaveCount(0);
});

test('loads_first_playtest_save_in_full_mvp', async ({ page }) => {
  await page.addInitScript(({ key, save }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
  }, { key: WORLD_SAVE_KEY, save: fixture });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Expressões de Lia' })).toHaveCount(1);
  for (const building of ['Salão', 'Correio', 'Home']) {
    await button(page, 'Voltar ao mapa').tap();
    await button(page, building).tap();
    await expect(page.getByRole('heading', { name: building, exact: true })).toBeVisible();
  }
  await page.reload();
  await expect(page.getByRole('button', { name: 'Expressões de Lia' })).toHaveCount(1);
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  expect(saved.characters.lia).toMatchObject({ id: 'lia', placement: fixture.world.characters.lia.placement });
  expect(saved.items['market-bread-prepared']).toEqual(fixture.world.items['market-bread-prepared']);
});
