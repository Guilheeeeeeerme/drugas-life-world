import { expect, test } from '@playwright/test';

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
  await back.tap();
  await expect(apartment).toBeVisible();

  await market.tap();
  await expect(page.getByRole('heading', { name: 'Mercadinho' })).toBeVisible();
  await back.tap();
  await expect(market).toBeVisible();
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
