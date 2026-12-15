export interface AvatarOption {
  id: string;
  label: string;
  value: string;
  swatch?: string;
}

function shapes(entries: readonly (readonly [string, string])[]): AvatarOption[] {
  return entries.map(([id, label]) => ({ id, label, value: id }));
}

function colors(entries: readonly (readonly [string, string, string])[]): AvatarOption[] {
  return entries.map(([id, label, value]) => ({ id, label, value, swatch: value }));
}

const none = ['none', 'Sem acessório'] as const;

export const avatarCatalog = {
  body: shapes([['child', 'Criança'], ['adult', 'Jovem / adulto'], ['baby', 'Bebê']]),
  skin: colors([
    ['rose', 'Rosada', 'f2ad8b'], ['pearl', 'Pérola', 'ffe4ce'], ['ivory', 'Marfim', 'f7d9bb'],
    ['sand', 'Areia', 'f6c7a6'], ['honey', 'Mel', 'efb691'], ['amber', 'Âmbar', 'd08b62'],
    ['ochre', 'Ocre', 'c0916e'], ['terra', 'Terracota', 'b97757'], ['copper', 'Cobre', 'ad694f'],
    ['cocoa', 'Cacau', '91604e'], ['coffee', 'Café', '754a3b'], ['ebony', 'Ébano', '543830'],
  ]),
  fringe: shapes([
    ['side', 'De lado'], ['straight', 'Reta'], ['short', 'Curtinha'], ['curly', 'Cacheada'],
    ['split', 'Dividida'], ['quiff', 'Topete'], ['zigzag', 'Em pontas'], ['soft', 'Ondulada'],
    ['long', 'Alongada'], ['none', 'Sem franja'],
  ]),
  cut: shapes([
    ['buns', 'Coques'], ['curls', 'Cachos'], ['bob', 'Chanel'], ['sweep', 'Repicado'],
    ['puffs', 'Pufes'], ['crop', 'Raspado'], ['braids', 'Tranças'], ['pony', 'Rabo de cavalo'],
    ['waves', 'Ondas longas'], ['page', 'Tigelinha'], ['tuft', 'Espigado'], ['bald', 'Sem cabelo'],
  ]),
  hair: colors([
    ['plum', 'Ameixa', '53314a'], ['ink', 'Preto', '392838'], ['chestnut', 'Castanho', '714a37'],
    ['copper', 'Ruivo', 'b85c49'], ['mocha', 'Chocolate', '483948'], ['ash', 'Cinza', 'aaa1a5'],
    ['blonde', 'Loiro', 'efca82'], ['gold', 'Dourado', 'c6935c'], ['white', 'Branco', 'fff0da'],
    ['violet', 'Violeta', '74618f'], ['peach', 'Pêssego', 'e8a383'], ['rose', 'Rosa', 'e884a5'],
    ['lilac', 'Lilás', 'b491dc'], ['blue', 'Azul', '79abd6'], ['mint', 'Menta', '75bd9d'],
    ['teal', 'Turquesa', '4a9fa2'],
  ]),
  eye: shapes([
    ['dot', 'Pontinho'], ['round', 'Redondo'], ['oval', 'Oval'], ['large', 'Grande'], ['wide', 'Largo'],
    ['almond', 'Amendoado'], ['small', 'Pequeno'], ['sleepy', 'Semicerrado'], ['star', 'Estrela'], ['lash', 'Com cílios'],
  ]),
  iris: colors([
    ['dark', 'Grafite', '53374d'], ['brown', 'Castanho', '885137'], ['amber', 'Âmbar', 'bf8a49'],
    ['green', 'Verde', '518462'], ['blue', 'Azul', '4d7baa'], ['lilac', 'Lilás', '9778b0'],
    ['gray', 'Cinza', '757884'], ['pink', 'Rosa', 'ba557b'],
  ]),
  brow: shapes([
    ['none', 'Sem sobrancelha'], ['thin', 'Fina'], ['curved', 'Arqueada'], ['thick', 'Grossa'],
    ['short', 'Curta'], ['long', 'Comprida'], ['up', 'Erguida'], ['down', 'Inclinada'],
  ]),
  mouth: shapes([
    ['smile', 'Sorriso'], ['tiny', 'Sorrisinho'], ['line', 'Reta'], ['oval', 'Redondinha'],
    ['grin', 'Com dentes'], ['heart', 'Coração'], ['pout', 'Bicinho'], ['wide', 'Sorriso largo'],
    ['line-up', 'Meio sorriso'], ['lower', 'Lábios cheios'],
  ]),
  nose: shapes([['none', 'Sem nariz'], ['dot', 'Pontinho'], ['button', 'Botão'], ['hook', 'Curvo']]),
  shirt: colors([
    ['lavender', 'Camiseta lavanda', 'b880bd'], ['sage', 'Jardineira sálvia', '8eb698'],
    ['coral', 'Vestido coral', 'e58696'], ['sky', 'Blusa marinheira', '79a9c8'],
    ['marigold', 'Moletom calêndula', 'ecad66'], ['periwinkle', 'Agasalho pervinca', 'aab1dc'],
    ['petal', 'Conjunto de pétalas', 'f6bfbb'], ['navy', 'Blazer marinho', '617393'],
    ['leaf', 'Capa de chuva', '659577'], ['sun', 'Conjunto girassol', 'eec869'],
    ['wine', 'Pijama amora', 'a35577'], ['cream', 'Suéter baunilha', 'f7e3b7'],
  ]),
  shoes: colors([
    ['navy', 'Sapatilha marinho', '646486'], ['rose', 'Sapato de fivela', 'cb7d91'],
    ['moss', 'Bota de trilha', '678b70'], ['cream', 'Sandália creme', 'edcf9c'],
    ['brown', 'Mocassim marrom', '9e6a58'], ['lilac', 'Pantufa lilás', 'a292ca'],
    ['red', 'Tênis vermelho', 'ca6066'], ['blue', 'Galocha azul', '6a91b9'],
  ]),
  freckles: shapes([['none', 'Sem sardas'], ['on', 'Sardas']]),
  blush: shapes([['none', 'Sem blush'], ['rose', 'Blush rosa']]),
  bandage: shapes([['none', 'Sem curativo'], ['on', 'Curativo']]),
  hearingAid: shapes([['none', 'Sem aparelho auditivo'], ['on', 'Aparelho auditivo']]),
  glasses: shapes([
    none, ['round', 'Redondos'], ['square', 'Quadrados'], ['cat', 'Gatinho'],
    ['heart', 'Corações'], ['sun', 'Escuros'], ['half', 'Meia armação'],
  ]),
  accessory: shapes([none, ['bow', 'Laço'], ['flower', 'Flor'], ['star', 'Estrela'], ['band', 'Tiara']]),
};

export type AvatarField = keyof typeof avatarCatalog;

const dyeIds = ['peach', 'rose', 'lilac', 'blue', 'mint', 'teal'];
export const salonDyes = avatarCatalog.hair.filter(({ id }) => dyeIds.includes(id));

export const salonClothes = [
  { id: 'petal-dress', label: 'Vestido de pétalas', slot: 'torso', color: 0xe59bae },
  { id: 'sky-shirt', label: 'Camisa céu', slot: 'torso', color: 0x80afcd },
  { id: 'sage-overall', label: 'Jardineira sálvia', slot: 'torso', color: 0x82ad91 },
  { id: 'sun-jacket', label: 'Casaco sol', slot: 'torso', color: 0xecc15c },
  { id: 'lavender-cape', label: 'Capa lavanda', slot: 'torso', color: 0xae90cd },
  { id: 'berry-dress', label: 'Vestido amora', slot: 'torso', color: 0xa95a87 },
  { id: 'star-tiara', label: 'Tiara de estrelas', slot: 'head', color: 0xffd882 },
  { id: 'moon-crown', label: 'Coroa da lua', slot: 'head', color: 0xe9c0e3 },
  { id: 'mint-hat', label: 'Chapéu menta', slot: 'head', color: 0xa1c997 },
  { id: 'peach-bow', label: 'Laço pêssego', slot: 'head', color: 0xe9998b },
  { id: 'rose-glasses', label: 'Óculos rosa', slot: 'face', color: 0xcf7198 },
  { id: 'blue-mask', label: 'Máscara azul', slot: 'face', color: 0x7ca9cf },
  { id: 'cream-boots', label: 'Botas creme', slot: 'feet', color: 0xe8cda1 },
  { id: 'red-shoes', label: 'Sapatos cereja', slot: 'feet', color: 0xc96a78 },
  { id: 'lilac-slippers', label: 'Pantufas lilás', slot: 'feet', color: 0xaf9acb },
] as const;

export const salonTools = [
  { id: 'scissors', label: 'Tesoura', color: 0xbc8bb4 },
  { id: 'comb', label: 'Pente', color: 0xa984c6 },
  { id: 'shine', label: 'Spray de brilho', color: 0xe8b766 },
  { id: 'facial', label: 'Máscara facial', color: 0xa3c99d },
] as const;

export const SALON_CHAIR_IDS = ['salon-chair-main', 'salon-chair-side'] as const;
export const SALON_WASH_ID = 'salon-wash';
export const SALON_FITTING_ID = 'salon-fitting';

export const salonStations = [
  { id: SALON_CHAIR_IDS[0], roomId: 'style', pose: 'seated', x: 74, y: 356 },
  { id: SALON_CHAIR_IDS[1], roomId: 'style', pose: 'seated', x: 175, y: 356 },
  { id: SALON_WASH_ID, roomId: 'style', pose: 'washing', x: 277, y: 356 },
  { id: SALON_FITTING_ID, roomId: 'costumes', pose: 'fitting', x: 180, y: 413 },
] as const;
