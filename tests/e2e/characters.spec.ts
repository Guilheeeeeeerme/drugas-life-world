import { expect, test, type Locator } from '@playwright/test';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';
import type { WorldState } from '../../src/world/types';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('portrait touch transfers one resident with worn gear, held food and packed contents', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const canvas = page.locator('.scene-stage canvas');
  const readWorld = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  const project = async (x: number, y: number) => {
    const box = (await page.locator('.scene-stage').boundingBox())!;
    const scale = Math.min(box.width / 360, box.height / 500);
    return { x: Math.round(box.x + x * scale), y: Math.round(box.y + (box.height - 500 * scale) / 2 + y * scale) };
  };
  const center = async (locator: Locator) => {
    const box = (await locator.boundingBox())!;
    return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
  };
  const cdp = await page.context().newCDPSession(page);
  const drag = async (start: { x: number; y: number }, end: { x: number; y: number }) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [end] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };

  await button('Jogar').tap();
  await button('Home').tap();
  await expect(canvas).toBeVisible();
  await button('Gaveta de personagens').tap();
  await expect(page.getByRole('group', { name: 'Retratos' }).getByRole('button')).toHaveCount(6);
  await button('Lia').tap();
  await expect(button('Expressões de Lia')).toBeVisible();
  await expect.poll(async () => (await readWorld()).characters.lia.placement).toMatchObject({
    kind: 'room', building: 'apartment', roomId: 'kitchen', x: 180, y: 410,
  });

  await drag(await project(282, 355), await project(180, 379));
  await drag(await project(114, 373), await project(180, 334));
  await drag(await project(137, 250), await project(180, 365));
  await drag(await project(190, 250), await project(139, 386));
  const before = await readWorld();
  expect(before.items['apartment-backpack'].placement).toEqual({ kind: 'worn', characterId: 'lia', slot: 'torso' });
  expect(before.items['apartment-cap'].placement).toEqual({ kind: 'worn', characterId: 'lia', slot: 'head' });
  expect(before.items['apartment-bread'].placement).toMatchObject({ kind: 'container', containerId: 'apartment-backpack' });
  expect(before.items['apartment-cheese'].placement).toEqual({ kind: 'hand', characterId: 'lia', slot: 'left' });
  expect(before.items['lia-beret'].placement).toMatchObject({ kind: 'surface', building: 'apartment', surfaceId: 'floor' });
  const face = await project(164, 346);
  await page.touchscreen.tap(face.x, face.y);
  await button('Paixão').tap();

  await button('Voltar ao mapa').tap();
  await button('Mercadinho').tap();
  await expect(button('Expressões de Lia')).toHaveCount(0);
  await button('Gaveta de personagens').tap();
  const portrait = await center(button('Lia'));
  const destination = await project(208, 418);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [portrait] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [destination] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  expect((await readWorld()).characters.lia.placement).toMatchObject({ building: 'apartment' });
  await drag(portrait, destination);
  await expect(button('Expressões de Lia')).toBeVisible();
  const after = await readWorld();
  expect(after.characters.lia).toMatchObject({
    placement: { kind: 'room', building: 'market', roomId: 'shop', x: expect.closeTo(208, 0), y: expect.closeTo(418, 0) },
    expression: 'love',
  });
  expect(Object.values(after.characters).filter(({ id }) => id === 'lia')).toHaveLength(1);
  expect(after.items).toEqual(before.items);

  for (const [building, id] of [['Escola', 'school'], ['Cuidados', 'care']] as const) {
    await button('Voltar ao mapa').tap();
    await button(building).tap();
    await button('Gaveta de personagens').tap();
    await button('Lia').tap();
    expect((await readWorld()).characters.lia.placement).toMatchObject({ kind: 'room', building: id });
    expect((await readWorld()).characters.lia.expression).toBe('love');
    expect((await readWorld()).items).toEqual(before.items);
  }
  await button('Voltar ao mapa').tap();
  await button('Mercadinho').tap();
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();

  await drag(await project(139, 397), await project(295, 434));
  expect((await readWorld()).items['apartment-cheese'].placement).toMatchObject({
    kind: 'surface', building: 'market', roomId: 'shop', surfaceId: 'floor',
  });
  await page.reload();
  await expect(button('Expressões de Lia')).toBeVisible();
  await button('Voltar ao mapa').tap();
  await button('Home').tap();
  await expect(button('Expressões de Lia')).toHaveCount(0);
});
