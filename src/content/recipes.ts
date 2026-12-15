interface Recipe {
  appliances: readonly string[];
  ingredients: readonly string[];
  output: string;
  byproduct?: { ingredient: string; kind: string };
}

const eggShell = { ingredient: 'egg', kind: 'eggshell' };

export const recipes: readonly Recipe[] = [
  { appliances: ['cooker', 'griddle'], ingredients: ['bread', 'cheese'], output: 'hot-sandwich' },
  { appliances: ['cooker', 'griddle'], ingredients: ['bread', 'cheese', 'meat'], output: 'hamburger' },
  { appliances: ['cooker', 'griddle'], ingredients: ['bread', 'cheese', 'egg'], output: 'complete-sandwich', byproduct: eggShell },
  { appliances: ['pot'], ingredients: ['pasta', 'tomato'], output: 'cooked-pasta' },
  { appliances: ['oven'], ingredients: ['pasta', 'cheese', 'tomato'], output: 'pizza' },
  { appliances: ['oven'], ingredients: ['flour', 'strawberry'], output: 'decorated-cake' },
  { appliances: ['oven'], ingredients: ['flour', 'egg', 'strawberry'], output: 'strawberry-cake', byproduct: eggShell },
  { appliances: ['blender'], ingredients: ['milk', 'banana'], output: 'smoothie', byproduct: { ingredient: 'banana', kind: 'banana-peel' } },
  { appliances: ['blender'], ingredients: ['milk', 'strawberry'], output: 'smoothie' },
  { appliances: ['cooker', 'pan', 'griddle'], ingredients: ['egg'], output: 'fried-egg', byproduct: eggShell },
  { appliances: ['cooker', 'griddle'], ingredients: ['sausage', 'bread'], output: 'hot-dog' },
  { appliances: ['coffee-machine'], ingredients: ['mug'], output: 'foamy-coffee' },
  { appliances: ['chocolate-machine'], ingredients: ['mug'], output: 'hot-chocolate' },
  { appliances: ['washer'], ingredients: ['clothes', 'soap'], output: 'clean-clothes' },
  { appliances: ['foam-mixer'], ingredients: ['foam-blue', 'foam-yellow'], output: 'foam-green' },
];

export const dishNames: Readonly<Record<string, string>> = {
  'hot-sandwich': 'Sanduíche quente',
  'hamburger': 'Hambúrguer',
  'complete-sandwich': 'Sanduíche completo',
  'cooked-pasta': 'Macarrão',
  'pizza': 'Pizza',
  'decorated-cake': 'Bolo decorado',
  'strawberry-cake': 'Bolo especial de morango',
  'smoothie': 'Vitamina',
  'fried-egg': 'Ovo frito',
  'hot-dog': 'Cachorro-quente',
  'foamy-coffee': 'Café com espuma',
  'hot-chocolate': 'Chocolate quente',
  'clean-clothes': 'Roupa limpa',
};

export const drinks = new Set(['foamy-coffee', 'hot-chocolate', 'smoothie', 'milk']);
export const foods = new Set([
  'apple', 'banana', 'bread', 'cheese', 'strawberry', 'tomato', 'hot-sandwich', 'hamburger', 'complete-sandwich',
  'cooked-pasta', 'pizza', 'pizza-slice', 'gold-cake', 'decorated-cake', 'strawberry-cake', 'fried-egg', 'hot-dog',
]);
