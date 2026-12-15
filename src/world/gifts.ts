import { giftCatalog, POST_ROOM, postGiftShelves } from '../content/gifts';
import type { GiftPackage, LocalDay, WorldItem, WorldState } from './types';

export const PACKAGE_TAPS = 3;

export function localDay(date = new Date()): LocalDay {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}` as LocalDay;
}

export function giftDay(world: WorldState, today: LocalDay): LocalDay {
  if (world.gifts.dayOffset === 0) return today;
  const [year, month, day] = today.split('-').map(Number);
  const shifted = new Date(year, month - 1, day);
  shifted.setDate(shifted.getDate() + world.gifts.dayOffset);
  return localDay(shifted);
}

export function advanceGiftDay(world: WorldState, days = 1): WorldState {
  if (!Number.isSafeInteger(days) || days <= 0 || !Number.isSafeInteger(world.gifts.dayOffset + days)) return world;
  return { ...world, gifts: { ...world.gifts, dayOffset: world.gifts.dayOffset + days } };
}

function nextGift(world: WorldState) {
  return giftCatalog.find(({ id }) => !world.gifts.claimedGiftIds.includes(id));
}

export function pendingGiftPackage(world: WorldState): [id: string, gift: GiftPackage] | undefined {
  return Object.entries(world.gifts.packages).find(([, { tapsRemaining }]) => tapsRemaining > 0);
}

export function giftAvailable(world: WorldState, today: LocalDay): boolean {
  const { lastClaimDay } = world.gifts;
  const effectiveDay = giftDay(world, today);
  return (!lastClaimDay || lastClaimDay < effectiveDay) && !pendingGiftPackage(world) && nextGift(world) !== undefined;
}

export function claimGift(world: WorldState, today: LocalDay): WorldState {
  if (!giftAvailable(world, today)) return world;
  const gift = nextGift(world)!;
  return {
    ...world,
    gifts: {
      claimedGiftIds: [...world.gifts.claimedGiftIds, gift.id],
      lastClaimDay: giftDay(world, today),
      dayOffset: world.gifts.dayOffset,
      packages: { ...world.gifts.packages, [`post-package-${gift.id}`]: { giftId: gift.id, tapsRemaining: PACKAGE_TAPS } },
    },
  };
}

export function tapGift(world: WorldState, packageId: string): WorldState {
  if (!Object.hasOwn(world.gifts.packages, packageId)) return world;
  const packageState = world.gifts.packages[packageId];
  if (packageState.tapsRemaining === 0) return world;
  const tapsRemaining = packageState.tapsRemaining - 1;
  const next = {
    ...world,
    gifts: {
      ...world.gifts,
      packages: { ...world.gifts.packages, [packageId]: { ...packageState, tapsRemaining } },
    },
  };
  return tapsRemaining === 0 ? reconcileGiftItems(next) : next;
}

export function reconcileGiftItems(world: WorldState): WorldState {
  const pending = new Set(Object.values(world.gifts.packages).filter(({ tapsRemaining }) => tapsRemaining > 0).map(({ giftId }) => giftId));
  const missing: Record<string, WorldItem> = {};
  for (const [index, gift] of giftCatalog.entries()) {
    const itemId = `post-gift-${gift.id}`;
    if (!world.gifts.claimedGiftIds.includes(gift.id) || pending.has(gift.id) || Object.hasOwn(world.items, itemId)) continue;
    const shelf = postGiftShelves[Math.floor(index / 4)];
    missing[itemId] = {
      id: itemId,
      kind: gift.id,
      placement: { kind: 'surface', building: 'post', roomId: POST_ROOM, surfaceId: shelf.id, x: 34 + (index % 4) * 67, y: 0 },
    };
  }
  return Object.keys(missing).length ? { ...world, items: { ...world.items, ...missing } } : world;
}
