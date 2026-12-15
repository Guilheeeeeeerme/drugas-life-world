import type { Bounds } from '../game/drop';
import type { BuildingId, PropState, WorldItem } from '../world/types';

export const MICROWAVE_ID = 'apartment-kitchen-microwave';
export const PICTURE_ID = 'apartment-kitchen-picture';
export const BEDROOM_POT_ID = 'apartment-bedroom-plant';
export const MARKET_PLANT_ID = 'market-plant';
export const MARKET_COLOR_IDS = ['market-blue', 'market-yellow', 'market-red'] as const;
export const ELEVATOR_ID = 'apartment-elevator';

export interface Activity {
  id: string;
  kind: string;
  name: string;
  bounds: Bounds;
  shape: string;
  color: number;
  open?: boolean;
  tray?: Bounds;
  handle?: Bounds;
}

function station(id: string, kind: string, name: string, shape: string, color: number,
  x: number, y: number, width: number, height: number, extra: Partial<Pick<Activity, 'open' | 'tray' | 'handle'>> = {}): Activity {
  return { id, kind, name, shape, color, bounds: { x, y, width, height }, ...extra };
}

function appliance(id: string, kind: string, name: string, shape: string, color: number,
  x: number, y: number, width: number, height: number, open?: boolean): Activity {
  return station(id, kind, name, shape, color, x, y, width, height, {
    open,
    tray: { x: x + 3, y: y + 2, width: width - 6, height: height - 10 },
    handle: { x, y: y + height - 12, width, height: 12 },
  });
}

export const apartmentActivities = [
  station('apartment-kitchen-window', 'day-night', 'Janela dia e noite', 'window', 0xa5d4db, 121, 94, 85, 79),
  station('apartment-kitchen-light', 'light', 'Luz da cozinha', 'hanging', 0xf7b58d, 145, 33, 40, 34),
  station(PICTURE_ID, 'picture', 'Quadro da sala', 'picture', 0xf1a791, 219, 88, 46, 57),
  station(MICROWAVE_ID, 'microwave', 'Micro-ondas', 'screen', 0xd9a5c2, 108, 186, 62, 46),
  station('apartment-kitchen-tv', 'screen', 'Televisão', 'screen', 0x8facce, 278, 29, 65, 47),
  appliance('apartment-kitchen-oven', 'oven', 'Forno', 'oven', 0xd08b98, 182, 273, 90, 55, false),
  appliance('apartment-kitchen-pot', 'pot', 'Panela do fogão', 'pot', 0xac9bc0, 28, 277, 61, 30),
  appliance('apartment-kitchen-pan', 'pan', 'Frigideira do fogão', 'pot', 0x96a6b8, 103, 312, 63, 30),
  station('apartment-kitchen-sink', 'water', 'Torneira da cozinha', 'faucet', 0x9ebac3, 172, 167, 42, 42),
  station('apartment-bedroom-window', 'day-night', 'Janela do quarto', 'window', 0x9fc7df, 435, 81, 103, 90),
  station('apartment-bedroom-computer', 'screen', 'Computador', 'screen', 0xa6a4d4, 372, 112, 54, 44),
  station('apartment-bedroom-lamp', 'light', 'Luminária do quarto', 'lamp', 0xf8c898, 628, 208, 40, 63),
  { ...appliance('apartment-bedroom-wardrobe', 'cabinet', 'Guarda-roupa', 'cabinet', 0xdba7be, 656, 100, 55, 105, false), handle: undefined },
  station(BEDROOM_POT_ID, 'plant', 'Vaso do quarto', 'plant', 0xdfb194, 664, 300, 45, 58),
  station('apartment-bathroom-curtain', 'curtain', 'Cortina do chuveiro', 'curtain', 0xc7a9d9, 894, 90, 106, 169, { open: false }),
  station('apartment-bathroom-shower', 'water', 'Chuveiro', 'shower', 0xa6c5d2, 998, 108, 53, 66),
  station('apartment-bathroom-sink', 'water', 'Torneira do banheiro', 'faucet', 0x9ebac3, 776, 234, 42, 34),
  station('apartment-bathroom-toilet', 'flush', 'Descarga', 'toilet', 0xffeee5, 1026, 268, 46, 60),
  appliance('apartment-bathroom-washer', 'washer', 'Máquina de lavar', 'screen', 0xa6bddb, 742, 344, 66, 61),
];

export const marketActivities = [
  station('market-restock', 'restock', 'Reabastecer prateleiras', 'crate', 0xaed3a2, 151, 136, 64, 42),
  station('market-fridge', 'fridge', 'Geladeira do mercado', 'cabinet', 0xa9c1db, 5, 18, 58, 81, {
    open: false, tray: { x: 7, y: 21, width: 54, height: 73 },
  }),
  appliance('market-coffee', 'coffee-machine', 'Cafeteira', 'coffee', 0xba8b81, 221, 139, 57, 53),
  appliance('market-chocolate', 'chocolate-machine', 'Máquina de chocolate', 'coffee', 0xbd98c5, 295, 139, 58, 53),
  appliance('market-griddle', 'griddle', 'Chapa do café', 'pot', 0xdba171, 226, 199, 63, 30),
  appliance('market-blender', 'blender', 'Liquidificador', 'blender', 0x8fb6a3, 298, 198, 55, 65),
  station('market-register', 'register', 'Caixa do mercado', 'screen', 0xabbd9e, 245, 248, 51, 35),
  station('market-scanner', 'scanner', 'Leitor do caixa', 'scanner', 0xc5b8d7, 300, 272, 51, 43),
  station(MARKET_PLANT_ID, 'plant', 'Planta do mercado', 'plant', 0xdfb194, 302, 319, 44, 53),
  ...MARKET_COLOR_IDS.map((id, index) =>
    station(id, 'color-button', ['Botão azul', 'Botão amarelo', 'Botão vermelho'][index], 'button',
      [0x74a8d8, 0xffcd70, 0xe8838c][index], 216 + index * 45, 54, 36, 34)),
];

export function initialActivityProps(): Record<string, PropState> {
  return Object.fromEntries([...apartmentActivities, ...marketActivities].map(({ id, kind, open }) =>
    [id, open === undefined ? { kind } : { kind, open }]));
}

type StockPosition = [id: string, kind: string, shelf: string, x: number];

const stockPositions: StockPosition[] = [
  ['market-bread', 'bread', 'middle-shelf', 42], ['market-cheese', 'cheese', 'middle-shelf', 94],
  ['market-egg', 'egg', 'middle-shelf', 160], ['market-apple', 'apple', 'upper-shelf', 27],
  ['market-apple-2', 'apple', 'upper-shelf', 65], ['market-banana', 'banana', 'upper-shelf', 109],
  ['market-strawberry', 'strawberry', 'lower-shelf', 23], ['market-tomato', 'tomato', 'lower-shelf', 57],
  ['market-milk', 'milk', 'lower-shelf', 94], ['market-pasta', 'pasta', 'pantry-shelf', 17],
  ['market-flour', 'flour', 'pantry-shelf', 61], ['market-meat', 'meat', 'pantry-shelf', 105],
  ['market-sausage', 'sausage', 'pantry-shelf', 150], ['market-soap', 'soap', 'pantry-shelf', 192],
];

function loose(id: string, kind: string, building: BuildingId, roomId: string, surfaceId: string, x: number, y = 0): WorldItem {
  return { id, kind, placement: { kind: 'surface', building, roomId, surfaceId, x, y } };
}

export const shelfStock = stockPositions.map(([id, kind, shelf, x]) => loose(id, kind, 'market', 'shop', shelf, x));
export const activityItems = [
  loose('market-cart-pink', 'cart', 'market', 'shop', 'floor', 52, 74),
  loose('market-cart-mint', 'cart', 'market', 'shop', 'floor', 288, 112),
  loose('market-money', 'play-money', 'market', 'shop', 'checkout', 92),
  loose('market-cafe-cup', 'mug', 'market', 'shop', 'floor', 273, 24),
  loose('apartment-clothes', 'clothes', 'apartment', 'bathroom', 'floor', 121, 115),
  loose('apartment-dryer', 'hair-dryer', 'apartment', 'bathroom', 'sink', 38),
  loose('apartment-guitar', 'guitar', 'apartment', 'bedroom_main', 'floor', 67, 92),
  loose('apartment-controller', 'game-controller', 'apartment', 'kitchen', 'floor', 322, 98),
];
