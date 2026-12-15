export const buildingIds = ['apartment', 'market', 'salon', 'post', 'school', 'care'] as const;
export type BuildingId = typeof buildingIds[number];

/** Scenes registered for play in the current wave; known save IDs may be wider. */
export const playableBuildingIds = ['apartment', 'market', 'salon', 'post', 'school', 'care'] as const satisfies readonly BuildingId[];
export type PlayableBuildingId = typeof playableBuildingIds[number];

export const screens = ['title', 'map', 'creator', ...buildingIds] as const;
export type Screen = typeof screens[number];

export function isPlayableBuilding(screen: Screen): screen is PlayableBuildingId {
  return (playableBuildingIds as readonly Screen[]).includes(screen);
}

export type LocalDay = `${number}-${number}-${number}`;
export type HandSlot = 'left' | 'right';
export type WearSlot = 'head' | 'face' | 'torso' | 'feet';
export type EquipmentSlot = HandSlot | WearSlot;

export const expressions = ['smile', 'laugh', 'love', 'surprise', 'scared', 'angry', 'cry', 'sleep'] as const;
export type Expression = typeof expressions[number];

export type Placement =
  | { kind: 'surface'; building: BuildingId; roomId: string; surfaceId: string; x: number; y: number }
  | { kind: 'container'; containerId: string; x: number; y: number }
  | { kind: 'hand'; characterId: string; slot: HandSlot }
  | { kind: 'worn'; characterId: string; slot: WearSlot }
  | { kind: 'removed' };

export type CharacterPlacement =
  | { kind: 'drawer' }
  | { kind: 'room'; building: BuildingId; roomId: string; x: number; y: number };

export interface WorldItem {
  id: string;
  kind: string;
  placement: Placement;
}

export interface Character {
  id: string;
  name: string;
  custom: boolean;
  appearance: Record<string, string>;
  placement: CharacterPlacement;
  expression: Expression;
  pose?: string;
  /** Fixed room furniture uses null. Older saves may omit this field even for seated characters. */
  furnitureId?: string | null;
}

export interface PropState {
  kind: string;
  open?: boolean;
  mode?: number;
  until?: number;
}

export interface Furniture {
  catalogId: string;
  x: number;
  y: number;
  mirrored: boolean;
}

export interface RoomDecor {
  wallId?: string;
  floorId?: string;
  furniture: Record<string, Furniture>;
}

export interface GiftPackage {
  giftId: string;
  tapsRemaining: number;
}

export interface GiftState {
  claimedGiftIds: string[];
  lastClaimDay?: LocalDay;
  /** Player-fired local-day offset; never a resource timer. */
  dayOffset: number;
  packages: Record<string, GiftPackage>;
}

export interface WorldState {
  screen: Screen;
  soundEnabled: boolean;
  characters: Record<string, Character>;
  items: Record<string, WorldItem>;
  props: Record<string, PropState>;
  decor: Record<string, RoomDecor>;
  secrets: Record<string, boolean>;
  gifts: GiftState;
}
