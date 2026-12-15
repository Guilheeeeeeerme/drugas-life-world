import { expect, test, type Page } from '@playwright/test';
import { sceneViewport } from '../../src/game/camera';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

async function openApartment(page: Page) {
  return openBuilding(page, 'Home', 1080, 360, 1);
}

async function openBuilding(page: Page, name: string, worldWidth: number, roomX = 0, roomIndex = 0) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Jogar', exact: true }).tap();
  await page.getByRole('button', { name, exact: true }).tap();
  const canvas = page.locator('.scene-host canvas');
  await expect(canvas).toBeVisible();
  const bounds = (await canvas.boundingBox())!;
  const viewport = sceneViewport(bounds.width, bounds.height, worldWidth);
  const cameraX = roomIndex * viewport.maxScroll / 2;
  return (x: number, y: number) => ({
    x: Math.round(bounds.x + viewport.offsetX + (roomX + x - cameraX) * viewport.scale),
    y: Math.round(bounds.y + viewport.offsetY + y * viewport.scale),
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
  const openLeaf = point(18, 195);
  await page.touchscreen.tap(openLeaf.x, openLeaf.y);
  await expect(cabinet).toHaveAttribute('aria-expanded', 'false');
  expect((await world(page)).items['apartment-mug'].placement).toEqual(original);

  await page.touchscreen.tap(door.x, door.y);
  await moveMug();
  expect((await world(page)).items['apartment-mug'].placement).toMatchObject({ kind: 'surface', surfaceId: 'floor' });
});

test('landscape_touch_can_close_the_cabinet_beside_the_mug', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  const point = await openApartment(page);
  const cabinet = page.getByRole('button', { name: 'Armário', exact: true });
  const original = (await world(page)).items['apartment-mug'].placement;
  const door = point(30, 205);
  const leafEdge = point(35, 211);

  await page.touchscreen.tap(door.x, door.y);
  await expect(cabinet).toHaveAttribute('aria-expanded', 'true');
  await page.touchscreen.tap(leafEdge.x, leafEdge.y);
  await expect(cabinet).toHaveAttribute('aria-expanded', 'false');
  expect((await world(page)).items['apartment-mug'].placement).toEqual(original);

  await page.touchscreen.tap(door.x, door.y);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(58, 219)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(144, 370)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect((await world(page)).items['apartment-mug'].placement).toMatchObject({ kind: 'surface', surfaceId: 'floor' });
});

test('landscape_touch_picks_the_closer_apple_when_hit_areas_overlap', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const cdp = await page.context().newCDPSession(page);
  const apples = ['market-apple', 'market-apple-2'];

  for (const [index, touchX] of [55, 79].entries()) {
    const point = await openBuilding(page, 'Mercadinho', 360);
    const original = (await world(page)).items;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(touchX, 166)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(310, 348)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const updated = (await world(page)).items;
    expect(updated[apples[index]].placement).toMatchObject({ kind: 'surface', surfaceId: 'floor' });
    expect(updated[apples[1 - index]]).toEqual(original[apples[1 - index]]);
    await page.evaluate(() => localStorage.clear());
  }
});

test('room_switches_stay_outside_the_canvas_and_hide_when_all_rooms_fit', async ({ page }) => {
  await openApartment(page);
  const canvas = page.locator('.scene-host canvas');
  const bedroom = page.getByRole('button', { name: 'Quarto', exact: true });
  await page.getByRole('button', { name: 'Sala', exact: true }).tap();
  await page.getByRole('button', { name: 'Elevador', exact: true }).press('Enter');
  const canvasBox = (await canvas.boundingBox())!;
  const buttonBox = (await bedroom.boundingBox())!;
  expect(buttonBox.y).toBeGreaterThanOrEqual(canvasBox.y + canvasBox.height);
  await bedroom.tap();
  await expect(bedroom).toHaveAttribute('aria-pressed', 'true');

  await page.setViewportSize({ width: 568, height: 320 });
  await expect(bedroom).toBeHidden();
  await expect(canvas).toBeVisible();
});
