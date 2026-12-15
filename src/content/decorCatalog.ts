export const decorTabs = [
  { id: 'walls', name: 'Paredes' }, { id: 'floors', name: 'Pisos' },
  { id: 'seats', name: 'Camas e sofás' }, { id: 'tables', name: 'Mesas e cadeiras' },
  { id: 'storage', name: 'Armários e estantes' }, { id: 'electronics', name: 'Eletrônicos e luzes' },
  { id: 'accents', name: 'Enfeites' },
] as const;

export type DecorTab = typeof decorTabs[number]['id'];
type Shape = 'wall' | 'floor' | 'sofa' | 'bed' | 'chair' | 'table' | 'shelf' | 'cupboard'
  | 'screen' | 'lamp' | 'speaker' | 'pillow' | 'pouf' | 'plant' | 'rug' | 'poster' | 'toy';

export const decorShapes: Record<Shape, readonly [number, number, string]> = {
  wall: [0, 0, '▨'], floor: [0, 0, '▧'], sofa: [104, 54, '🛋️'], bed: [109, 47, '🛏️'],
  chair: [48, 59, '🪑'], table: [80, 50, '▤'], shelf: [75, 78, '📚'], cupboard: [70, 76, '🚪'],
  screen: [57, 44, '📺'], lamp: [42, 69, '💡'], speaker: [36, 52, '🔊'], pillow: [42, 25, '◆'],
  pouf: [51, 31, '●'], plant: [39, 53, '🪴'], rug: [110, 32, '▰'],
  poster: [42, 52, '🖼️'], toy: [43, 34, '🧸'],
};

export interface DecorEntry {
  id: string;
  name: string;
  tab: DecorTab;
  shape: Shape;
  color: number;
  detail: number;
}

function entries(tab: DecorTab, values: [string, string, Shape, number, number][]): DecorEntry[] {
  return values.map(([id, name, shape, color, detail]) => ({ id, name, tab, shape, color, detail }));
}

export const decorCatalog = [
  ...entries('walls', [
    ['pink-stripe', 'Rosa listrada', 'wall', 0xf6c4d7, 0xcf83a6],
    ['lavender-dots', 'Lavanda poá', 'wall', 0xd9c9ed, 0xae93cc],
    ['blue-tile', 'Azulejo azul', 'wall', 0xcde4ee, 0x9dbbce],
    ['mint-stripe', 'Menta listrada', 'wall', 0xcfecd8, 0xa4c9ac],
    ['honey-dots', 'Mel poá', 'wall', 0xffe4ad, 0xd9ab76],
    ['peach-tile', 'Azulejo pêssego', 'wall', 0xf2c9af, 0xcd9a8b],
    ['cream-wall', 'Creme', 'wall', 0xf9e9c8, 0xf0d7a5],
    ['night-wall', 'Céu estrelado', 'wall', 0xa6add9, 0xffecc5],
  ]),
  ...entries('floors', [
    ['honey-floor', 'Madeira de mel', 'floor', 0xf0bd8d, 0xcf9a72],
    ['walnut-floor', 'Madeira escura', 'floor', 0xbe8a77, 0x986b64],
    ['mint-floor', 'Ladrilho menta', 'floor', 0xb4d8c9, 0x8fb9a9],
    ['peach-floor', 'Ladrilho pêssego', 'floor', 0xf4c1ab, 0xdc9e8b],
    ['lilac-floor', 'Ladrilho lilás', 'floor', 0xd5c6e0, 0xa793c0],
    ['sand-floor', 'Pedra areia', 'floor', 0xf3dda9, 0xd4bb8d],
  ]),
  ...entries('seats', [
    ['berry-sofa', 'Sofá amora', 'sofa', 0xbe83b2, 0xf1bdcd],
    ['sage-sofa', 'Sofá sálvia', 'sofa', 0x80b39d, 0xc3dfb5],
    ['peach-sofa', 'Sofá pêssego', 'sofa', 0xe4a382, 0xf9d2a5],
    ['rose-bed', 'Cama rosa', 'bed', 0xd589a8, 0xffd5da],
    ['star-bed', 'Cama estrela', 'bed', 0xab9dd5, 0xffe29c],
    ['cloud-bed', 'Cama nuvem', 'bed', 0x9ec7dd, 0xeff0f4],
  ]),
  ...entries('tables', [
    ['honey-table', 'Mesa de mel', 'table', 0xde9a6e, 0xffdb9f],
    ['mint-table', 'Mesa menta', 'table', 0x75a990, 0xcde8b8],
    ['rose-table', 'Mesa rosa', 'table', 0xc580a0, 0xf7c2d4],
    ['blue-chair', 'Cadeira azul', 'chair', 0x87aeca, 0xb7e2ea],
    ['peach-chair', 'Cadeira pêssego', 'chair', 0xdb9879, 0xffd1ad],
    ['sage-chair', 'Cadeira sálvia', 'chair', 0x92b78a, 0xcee2b4],
  ]),
  ...entries('storage', [
    ['mint-cupboard', 'Armário menta', 'cupboard', 0x9ac2a2, 0xcfe5b8],
    ['berry-cupboard', 'Armário amora', 'cupboard', 0xab7c9f, 0xefc0dc],
    ['peach-cupboard', 'Armário pêssego', 'cupboard', 0xd49b7f, 0xf8d0a5],
    ['cloud-shelf', 'Estante nuvem', 'shelf', 0x9eafd4, 0xe6e6f6],
    ['honey-shelf', 'Estante de mel', 'shelf', 0xc89769, 0xffd49a],
  ]),
  ...entries('electronics', [
    ['mint-screen', 'TV menta', 'screen', 0xaad2b3, 0x8bd5d9],
    ['pink-screen', 'TV rosa', 'screen', 0xedb0c0, 0xbd9bd6],
    ['blue-speaker', 'Caixa de som azul', 'speaker', 0x96b5d2, 0xd0ddf3],
    ['honey-speaker', 'Caixa de som de mel', 'speaker', 0xd99b6c, 0xffdba5],
    ['star-lamp', 'Luminária estrela', 'lamp', 0xd79d74, 0xffdf96],
    ['lilac-lamp', 'Luminária lilás', 'lamp', 0xb89acb, 0xeac6ed],
  ]),
  ...entries('accents', [
    ['berry-pillow', 'Almofada amora', 'pillow', 0xb77caa, 0xefb9da],
    ['sun-pillow', 'Almofada sol', 'pillow', 0xf0be77, 0xffefba],
    ['cloud-pouf', 'Pufe nuvem', 'pouf', 0xaeb9df, 0xe7e9f7],
    ['mint-pouf', 'Pufe menta', 'pouf', 0x83b89c, 0xc1e4b7],
    ['rose-plant', 'Planta rosa', 'plant', 0xe7a7af, 0x8db998],
    ['blue-plant', 'Planta azul', 'plant', 0x94b8d6, 0xa3bf88],
    ['star-rug', 'Tapete estrela', 'rug', 0xdfa3c0, 0xffdb98],
    ['lake-rug', 'Tapete lago', 'rug', 0xa4c9d3, 0xd6e9e7],
    ['moon-poster', 'Quadro da lua', 'poster', 0xa29cca, 0xffe297],
    ['toy-bear', 'Urso de brinquedo', 'toy', 0xcf927a, 0xf2bfaa],
  ]),
] satisfies DecorEntry[];

export function findDecor(id: string | undefined): DecorEntry | undefined {
  return decorCatalog.find((entry) => entry.id === id);
}
