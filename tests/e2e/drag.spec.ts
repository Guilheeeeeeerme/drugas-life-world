import { expect, test, type Page } from '@playwright/test';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

async function openApartment(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Jogar', exact: true }).tap();
  await page.getByRole('button', { name: 'Apartamento', exact: true }).tap();
  const canvas = page.locator('.scene-host canvas');
  await expect(canvas).toBeVisible();
  const bounds = (await canvas.boundingBox())!;
  const scale = Math.min(bounds.width / 360, bounds.height / 500);
  return (x: number, y: number) => ({
    x: Math.round(bounds.x + x * scale),
    y: Math.round(bounds.y + (bounds.height - 500 * scale) / 2 + y * scale),
  });
}

async function world(page: Page): Promise<WorldState> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
}

test('cancelled_touch_leaves_item_in_place', async ({ page }) => {
  const point = await openApartment(page);
  const original = (await world(page)).items['apartment-bread'].placement;
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchCancel' | 'touchEnd', touchPoints: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints });

  await send('touchStart', [point(137, 246)]);
  await send('touchMove', [point(217, 335)]);
  await send('touchCancel', []);
  expect((await world(page)).items['apartment-bread'].placement).toEqual(original);

  await send('touchStart', [point(137, 246)]);
  await send('touchMove', [point(217, 335)]);
  await send('touchEnd', []);
  await expect.poll(async () => (await world(page)).items['apartment-bread'].placement).toMatchObject({
    kind: 'surface', building: 'apartment', roomId: 'kitchen', surfaceId: 'floor',
  });
});

test('empty_space_pans_instead_of_moving_an_item', async ({ page }) => {
  const point = await openApartment(page);
  const original = (await world(page)).items;
  const canvas = page.locator('.scene-host canvas');
  const before = await canvas.screenshot();
  const start = point(303, 106);
  const end = point(42, 106);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false);
  expect((await world(page)).items).toEqual(original);
});

test('closed_cabinet_preserves_its_contents_until_reopened', async ({ page }) => {
  const point = await openApartment(page);
  const cabinet = page.getByRole('button', { name: 'Armário', exact: true });
  const original = (await world(page)).items['apartment-mug'].placement;
  const mug = point(58, 219);
  const floor = point(144, 370);
  const moveMug = async () => {
    await page.mouse.move(mug.x, mug.y);
    await page.mouse.down();
    await page.mouse.move(floor.x, floor.y, { steps: 4 });
    await page.mouse.up();
  };

  await expect(cabinet).toHaveAttribute('aria-expanded', 'false');
  await moveMug();
  expect((await world(page)).items['apartment-mug'].placement).toEqual(original);

  const door = point(30, 205);
  await page.touchscreen.tap(door.x, door.y);
  await expect(cabinet).toHaveAttribute('aria-expanded', 'true');
  await page.touchscreen.tap(door.x, door.y);
  await expect(cabinet).toHaveAttribute('aria-expanded', 'false');
  expect((await world(page)).items['apartment-mug'].placement).toEqual(original);

  await page.touchscreen.tap(door.x, door.y);
  await moveMug();
  expect((await world(page)).items['apartment-mug'].placement).toMatchObject({ kind: 'surface', surfaceId: 'floor' });
});
