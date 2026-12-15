import { expect, test } from '@playwright/test';
import { createInitialWorld } from '../../src/world/initial';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('opens_map_from_title_on_mobile', async ({ page }) => {
  await page.goto('./');

  const play = page.getByRole('button', { name: 'Jogar', exact: true });
  await expect(play).toBeVisible();
  const bounds = await play.boundingBox();
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
  const fitsViewport = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(await fitsViewport()).toBe(true);

  await play.tap();
  const apartment = page.getByRole('button', { name: 'Apartamento', exact: true });
  const market = page.getByRole('button', { name: 'Mercadinho', exact: true });
  await expect(apartment).toBeVisible();
  await expect(market).toBeVisible();
  expect(await fitsViewport()).toBe(true);

  await apartment.tap();
  await expect(page.getByRole('heading', { name: 'Apartamento' })).toBeVisible();
  const back = page.getByRole('button', { name: 'Voltar ao mapa' });
  await page.keyboard.press('Tab');
  await expect(back).toBeFocused();
  await back.tap();
  await expect(apartment).toBeVisible();

  await market.tap();
  await expect(page.getByRole('heading', { name: 'Mercadinho' })).toBeVisible();
  await back.tap();
  await expect(market).toBeVisible();
});

test('persists_navigation_and_sound_and_reuses_restore_confirmation', async ({ page }) => {
  await page.goto('./');
  const cabinet = 'apartment-kitchen-cabinet';
  const world = createInitialWorld();
  world.props[cabinet].open = true;
  await page.evaluate(({ key, world }) => {
    window.localStorage.setItem(key, JSON.stringify({ schemaVersion: 1, world }));
  }, { key: WORLD_SAVE_KEY, world });
  await page.reload();

  const cabinetOpen = () => page.evaluate(({ key, cabinet }) => {
    const raw = window.localStorage.getItem(key);
    return raw && JSON.parse(raw).world.props[cabinet].open;
  }, { key: WORLD_SAVE_KEY, cabinet });

  const sound = page.getByRole('button', { name: 'Som', exact: true });
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');

  const restore = page.getByRole('button', { name: 'Restaurar', exact: true });
  const confirmation = page.getByRole('dialog', { name: 'Restaurar o mundo?' });
  await restore.tap();
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: 'Cancelar' }).tap();
  await expect(confirmation).toBeHidden();
  expect(await cabinetOpen()).toBe(true);

  await page.getByRole('button', { name: 'Jogar', exact: true }).tap();
  await page.getByRole('button', { name: 'Mercadinho', exact: true }).tap();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mercadinho' })).toBeVisible();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('button', { name: 'Voltar ao mapa' }).tap();
  await restore.tap();
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: 'Restaurar mundo' }).tap();
  await expect(confirmation).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Mapa do bairro' })).toBeVisible();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(cabinetOpen).toBe(false);
});

test('keeps_navigation_available_after_rotating_the_phone', async ({ page }) => {
  await page.goto('./');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole('button', { name: 'Jogar', exact: true }).tap();
  await page.getByRole('button', { name: 'Mercadinho', exact: true }).tap();
  await expect(page.getByRole('heading', { name: 'Mercadinho' })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Voltar ao mapa' }).tap();
  await expect(page.getByRole('heading', { name: 'Mapa do bairro' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('building back ignores moved and cancelled touches and accepts keyboard and mouse', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Jogar', exact: true }).tap();
  await page.getByRole('button', { name: 'Mercadinho', exact: true }).tap();
  const back = page.getByRole('button', { name: 'Voltar ao mapa' });
  const heading = page.getByRole('heading', { name: 'Mercadinho' });
  await expect(heading).toBeVisible();
  const box = (await back.boundingBox())!;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);

  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + 9, y: point.y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(heading).toBeVisible();

  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect(heading).toBeVisible();

  const mapHeading = page.getByRole('heading', { name: 'Mapa do bairro' });
  await back.press('Enter');
  await expect(mapHeading).toBeFocused();

  await page.getByRole('button', { name: 'Mercadinho', exact: true }).click();
  await back.click();
  await expect(mapHeading).toBeFocused();
});
