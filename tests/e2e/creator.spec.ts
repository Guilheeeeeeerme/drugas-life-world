import { expect, test } from '@playwright/test';
import { sceneViewport } from '../../src/game/camera';
import { createInitialWorld } from '../../src/world/initial';
import type { WorldState } from '../../src/world/types';
import { WORLD_SAVE_KEY } from '../../src/world/persistence';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('saved_avatar_appears_first_in_drawer', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Jogar').tap();
  await button('Criador').tap();
  await button('Novo personagem').tap();
  await expect(page.getByRole('img', { name: 'Prévia do personagem' })).toBeVisible();
  await button('Girar personagem').tap();
  await button('Testar expressão').tap();
  await page.getByRole('tab', { name: 'Cabelo' }).tap();
  await button('Pêssego').tap();
  await button('Concluir').tap();
  await button('Salão').tap();
  await button('Gaveta de personagens').tap();
  const portraits = page.getByRole('group', { name: 'Retratos' }).getByRole('button');
  await expect(portraits).toHaveCount(7);
  await expect(portraits.first()).toHaveAccessibleName('Personagem 1');
  await page.reload();
  await button('Gaveta de personagens').tap();
  await expect(portraits.first()).toHaveAccessibleName('Personagem 1');
  const appearance = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world.characters['custom-1'].appearance, WORLD_SAVE_KEY);
  expect(appearance.hair).toBe('e8a383');
});

test('uses the salon tools and fitting room with touch', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const stage = page.locator('.scene-stage');
  const readWorld = (): Promise<WorldState> =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  const project = async (x: number, y: number, room = 0) => {
    const box = (await stage.boundingBox())!;
    const view = sceneViewport(box.width, box.height, 720);
    return {
      x: Math.round(box.x + view.offsetX + (x + room * (360 - view.maxScroll)) * view.scale),
      y: Math.round(box.y + view.offsetY + y * view.scale),
    };
  };
  const cdp = await page.context().newCDPSession(page);
  const drag = async (x: number, y: number, endX: number, endY: number, room = 0) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await project(x, y, room)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [await project(endX, endY, room)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };

  await button('Jogar').tap();
  await button('Salão').tap();
  await expect(stage.locator('canvas')).toBeVisible();
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();
  await button('Gaveta de personagens').tap();
  await drag(180, 368, 74, 314);
  await expect.poll(async () => (await readWorld()).characters.lia).toMatchObject({
    pose: 'seated', placement: { x: 74, y: 356 },
  });
  await drag(74, 313, 175, 313);
  await expect.poll(async () => (await readWorld()).characters.lia.placement).toMatchObject({ x: 175 });
  const base = (await readWorld()).characters.lia.appearance.hair;

  await drag(90, 194, 175, 297);
  await expect.poll(async () => (await readWorld()).characters.lia.appearance.style).toBe('curls');
  await drag(150, 194, 175, 297);
  await expect.poll(async () => (await readWorld()).characters.lia.appearance.combed).toBe('on');
  await drag(45, 137, 175, 297);
  await expect.poll(async () => (await readWorld()).characters.lia.appearance.dye).toBe('e8a383');
  await drag(210, 194, 175, 297);
  await drag(270, 194, 175, 297);
  await expect.poll(async () => (await readWorld()).characters.lia.appearance).toMatchObject({ shine: 'on', facial: 'on' });

  await drag(175, 307, 277, 307);
  await expect.poll(async () => (await readWorld()).characters.lia.pose).toBe('washing');
  const faucet = await project(324, 290);
  await page.touchscreen.tap(faucet.x, faucet.y);
  const washed = (await readWorld()).characters.lia.appearance;
  expect(washed.hair).toBe(base);
  expect(washed.dye).toBeUndefined();
  expect(washed.shine).toBeUndefined();
  expect(washed.facial).toBeUndefined();

  await button('Fantasias').tap();
  await button('Gaveta de personagens').tap();
  await button('Lia').tap();
  await button('Gaveta de personagens').tap();
  const lia = (await readWorld()).characters.lia;
  expect(lia).toMatchObject({ placement: { roomId: 'costumes' } });
  if (lia.placement.kind !== 'room') throw new Error('Lia was not summoned into the costume shop');
  if (lia.pose !== 'fitting') await drag(lia.placement.x, lia.placement.y - 42, 180, 372, 1);
  await expect.poll(async () => (await readWorld()).characters.lia.pose).toBe('fitting');
  await drag(58, 124, 180, 379, 1);
  await expect.poll(async () => (await readWorld()).items['salon-outfit-petal-dress'].placement).toEqual({
    kind: 'worn', characterId: 'lia', slot: 'torso',
  });
  await page.reload();
  expect((await readWorld()).items['salon-outfit-petal-dress'].placement).toMatchObject({ kind: 'worn', characterId: 'lia' });
});

test('adds the salon to schema one saves while keeping prepared and removed items', async ({ page }) => {
  const prior = createInitialWorld();
  prior.screen = 'map';
  prior.soundEnabled = false;
  const bread = prior.items['apartment-bread'];
  prior.items['apartment-bread'] = { ...bread, placement: { kind: 'removed' } };
  prior.items['apartment-bread-prepared'] = { ...bread, id: 'apartment-bread-prepared', kind: 'hot-sandwich' };
  for (const id of Object.keys(prior.items)) {
    if (id.startsWith('salon-')) delete prior.items[id];
  }
  for (const id of Object.keys(prior.props)) {
    if (id.startsWith('salon-')) delete prior.props[id];
  }
  await page.addInitScript(({ key, world }) => {
    localStorage.setItem(key, JSON.stringify({ schemaVersion: 1, world }));
  }, { key: WORLD_SAVE_KEY, world: prior });
  await page.goto('./');
  await page.getByRole('button', { name: 'Salão', exact: true }).tap();
  const hydrated: WorldState = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  expect(hydrated.soundEnabled).toBe(false);
  expect(hydrated.items['apartment-bread'].placement.kind).toBe('removed');
  expect(hydrated.items['apartment-bread-prepared']).toEqual(prior.items['apartment-bread-prepared']);
  expect(Object.keys(hydrated.items).filter((id) => id.startsWith('salon-outfit-'))).toHaveLength(15);
  expect(hydrated.props['salon-fitting']).toEqual({ kind: 'salon-fitting', open: true });
});

test('starting outfits and footwear change the preview silhouette', async ({ page }) => {
  await page.goto('./');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Jogar').tap();
  await button('Criador').tap();
  await button('Novo personagem').tap();
  await page.getByRole('tab', { name: 'Roupas' }).tap();
  const preview = page.getByRole('img', { name: 'Prévia do personagem' });
  const silhouette = (top: number, height: number) => preview.evaluate((element, region) => {
    const canvas = element as HTMLCanvasElement;
    const scale = canvas.height / 132;
    const data = canvas.getContext('2d')!.getImageData(
      0, Math.round(canvas.height * 0.9 + region.top * scale), canvas.width, Math.round(region.height * scale),
    ).data;
    return Array.from({ length: data.length / 4 }, (_, index) => data[index * 4 + 3] > 127);
  }, { top, height });
  const differentPixels = (before: boolean[], after: boolean[]) =>
    before.filter((occupied, index) => occupied !== after[index]).length;

  const tee = await silhouette(-46, 35);
  await button('Vestido coral').tap();
  expect(differentPixels(tee, await silhouette(-46, 35))).toBeGreaterThan(40);
  await button('Camiseta lavanda').tap();
  const flats = await silhouette(-23, 25);
  await button('Bota de trilha').tap();
  expect(differentPixels(flats, await silhouette(-23, 25))).toBeGreaterThan(30);
  await button('Vestido coral').tap();
  await button('Concluir').tap();
  const world: WorldState = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).world, WORLD_SAVE_KEY);
  expect(world.characters['custom-1'].appearance).toMatchObject({ shirt: 'e58696', shoes: '678b70' });
  await button('Criador').tap();
  await button('Personagem 1').tap();
  await page.getByRole('tab', { name: 'Roupas' }).tap();
  await expect(button('Vestido coral')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('Bota de trilha')).toHaveAttribute('aria-pressed', 'true');
});
