export type Category = 'skin' | 'head' | 'face' | 'neck' | 'hand' | 'bg' | 'food';

export interface Item {
  id: string;
  name: string;
  category: Category;
  price: number;
  level?: number;
  /** weight > 0: comida basura que engorda; < 0: comida sana que adelgaza un poco. */
  effect?: { hunger?: number; fun?: number; health?: number; weight?: number };
}

export const CATEGORY_LABELS: Record<Category, string> = {
  skin: 'Aspectos',
  head: 'Cabeza',
  face: 'Cara',
  neck: 'Cuello',
  hand: 'En las manos',
  bg: 'Fondos',
  food: 'Comida',
};

export const ITEMS: Item[] = [
  { id: 'skin-original', name: 'Original', category: 'skin', price: 0 },
  { id: 'skin-rosa', name: 'Algodón rosa', category: 'skin', price: 60 },
  { id: 'skin-medianoche', name: 'Medianoche', category: 'skin', price: 120 },
  { id: 'skin-canela', name: 'Canela', category: 'skin', price: 200 },
  { id: 'skin-nieve', name: 'Nieve', category: 'skin', price: 80 },
  { id: 'skin-menta', name: 'Menta', category: 'skin', price: 90 },
  { id: 'skin-cielo', name: 'Cielo', category: 'skin', price: 90 },
  { id: 'skin-limon', name: 'Limón', category: 'skin', price: 100 },
  { id: 'skin-melocoton', name: 'Melocotón', category: 'skin', price: 110 },
  { id: 'skin-coral', name: 'Coral', category: 'skin', price: 130 },
  { id: 'skin-lavanda', name: 'Lavanda', category: 'skin', price: 140 },
  { id: 'skin-bosque', name: 'Bosque', category: 'skin', price: 160 },
  { id: 'skin-chicle', name: 'Chicle', category: 'skin', price: 180 },
  { id: 'skin-carbon', name: 'Carbón', category: 'skin', price: 220, level: 3 },
  { id: 'skin-cereza', name: 'Cereza', category: 'skin', price: 260, level: 4 },
  { id: 'skin-oceano', name: 'Océano', category: 'skin', price: 300, level: 5 },
  { id: 'skin-galaxia', name: 'Galaxia', category: 'skin', price: 600, level: 8 },
  { id: 'skin-dorado', name: 'Dorado', category: 'skin', price: 1500, level: 12 },
  { id: 'skin-diamante', name: 'Diamante', category: 'skin', price: 3000, level: 15 },

  { id: 'head-gorra', name: 'Gorra', category: 'head', price: 40 },
  { id: 'head-lazo', name: 'Lazo', category: 'head', price: 40 },
  { id: 'head-gorro', name: 'Gorro de lana', category: 'head', price: 80 },
  { id: 'head-chistera', name: 'Sombrero de copa', category: 'head', price: 250 },
  { id: 'head-flor', name: 'Flor', category: 'head', price: 55 },
  { id: 'head-boina', name: 'Boina', category: 'head', price: 95 },
  { id: 'head-chef', name: 'Gorro de chef', category: 'head', price: 140 },
  { id: 'head-fiesta', name: 'Gorro de fiesta', category: 'head', price: 50 },
  { id: 'head-corona-flores', name: 'Corona de flores', category: 'head', price: 85 },
  { id: 'head-conejo', name: 'Orejas de conejo', category: 'head', price: 110 },
  { id: 'head-helice', name: 'Gorra con hélice', category: 'head', price: 130 },
  { id: 'head-papanoel', name: 'Gorro navideño', category: 'head', price: 150 },
  { id: 'head-vaquero', name: 'Sombrero vaquero', category: 'head', price: 180 },
  { id: 'head-pirata', name: 'Sombrero pirata', category: 'head', price: 220, level: 3 },
  { id: 'head-tiara', name: 'Tiara', category: 'head', price: 280, level: 4 },
  { id: 'head-vikingo', name: 'Casco vikingo', category: 'head', price: 340, level: 5 },
  { id: 'head-halo', name: 'Aureola', category: 'head', price: 500, level: 7 },
  { id: 'head-corona', name: 'Corona', category: 'head', price: 800, level: 10 },

  { id: 'face-gafas', name: 'Gafas redondas', category: 'face', price: 50 },
  { id: 'face-bigote', name: 'Bigote', category: 'face', price: 70 },
  { id: 'face-gafas-sol', name: 'Gafas de sol', category: 'face', price: 120 },
  { id: 'face-corazon', name: 'Gafas de corazón', category: 'face', price: 90 },
  { id: 'face-estrella', name: 'Gafas de estrella', category: 'face', price: 100 },
  { id: 'face-3d', name: 'Gafas 3D', category: 'face', price: 110 },
  { id: 'face-buceo', name: 'Gafas de buceo', category: 'face', price: 160 },
  { id: 'face-antifaz', name: 'Antifaz', category: 'face', price: 200, level: 3 },
  { id: 'face-monoculo', name: 'Monóculo', category: 'face', price: 300 },

  { id: 'neck-pajarita', name: 'Pajarita', category: 'neck', price: 45 },
  { id: 'neck-bufanda', name: 'Bufanda', category: 'neck', price: 90 },
  { id: 'neck-panuelo', name: 'Pañuelo', category: 'neck', price: 70 },
  { id: 'neck-babero', name: 'Babero', category: 'neck', price: 35 },
  { id: 'neck-corbata', name: 'Corbata', category: 'neck', price: 80 },
  { id: 'neck-hawaiano', name: 'Collar hawaiano', category: 'neck', price: 120 },
  { id: 'neck-perlas', name: 'Collar de perlas', category: 'neck', price: 240, level: 3 },
  { id: 'neck-medalla', name: 'Medalla de oro', category: 'neck', price: 400, level: 6 },
  { id: 'neck-cadena', name: 'Cadena con diamante', category: 'neck', price: 900, level: 10 },
  { id: 'neck-collar', name: 'Collar con cascabel', category: 'neck', price: 150 },

  { id: 'hand-globo', name: 'Globo', category: 'hand', price: 110 },
  { id: 'hand-piruleta', name: 'Piruleta', category: 'hand', price: 70 },
  { id: 'hand-helado', name: 'Cucurucho', category: 'hand', price: 90 },
  { id: 'hand-ramo', name: 'Ramo de flores', category: 'hand', price: 130 },
  { id: 'hand-varita', name: 'Varita mágica', category: 'hand', price: 260, level: 4 },
  { id: 'hand-ukelele', name: 'Ukelele', category: 'hand', price: 350, level: 6 },
  { id: 'hand-libro', name: 'Libro Constitucional', category: 'hand', price: 320, level: 4 },
  { id: 'hand-trompeta', name: 'Trompeta', category: 'hand', price: 380, level: 5 },

  { id: 'bg-playa', name: 'Playa', category: 'bg', price: 150 },
  { id: 'bg-bosque', name: 'Bosque', category: 'bg', price: 150 },
  { id: 'bg-espacio', name: 'Espacio', category: 'bg', price: 400 },

  // Sana: llena menos, cuida la salud y ayuda a adelgazar.
  { id: 'food-manzana', name: 'Manzana', category: 'food', price: 3, effect: { hunger: 10, health: 1, weight: -1 } },
  { id: 'food-platano', name: 'Plátano', category: 'food', price: 3, effect: { hunger: 11, weight: -1 } },
  { id: 'food-fresas', name: 'Fresas', category: 'food', price: 5, effect: { hunger: 9, fun: 2, health: 1, weight: -1 } },
  { id: 'food-uvas', name: 'Uvas', category: 'food', price: 5, effect: { hunger: 10, health: 1, weight: -1 } },
  { id: 'food-sandia', name: 'Sandía', category: 'food', price: 6, effect: { hunger: 12, fun: 3, weight: -1 } },
  { id: 'food-zanahoria', name: 'Zanahoria', category: 'food', price: 4, effect: { hunger: 12, health: 1, weight: -1 } },
  { id: 'food-brocoli', name: 'Brócoli', category: 'food', price: 5, effect: { hunger: 12, health: 3, weight: -2 } },
  { id: 'food-ensalada', name: 'Ensalada', category: 'food', price: 9, effect: { hunger: 20, health: 4, weight: -3 } },
  { id: 'food-leche', name: 'Leche', category: 'food', price: 5, effect: { hunger: 12, health: 3 } },
  { id: 'food-huevo', name: 'Huevo frito', category: 'food', price: 6, effect: { hunger: 16 } },
  { id: 'food-sopa', name: 'Sopa', category: 'food', price: 8, effect: { hunger: 22, health: 3, weight: -1 } },
  { id: 'food-pescado', name: 'Pescado', category: 'food', price: 10, effect: { hunger: 26, health: 2 } },
  { id: 'food-sushi', name: 'Sushi', category: 'food', price: 14, effect: { hunger: 26, fun: 4, health: 2 } },
  { id: 'food-bocadillo', name: 'Bocadillo', category: 'food', price: 8, effect: { hunger: 22 } },
  { id: 'food-espaguetis', name: 'Espaguetis', category: 'food', price: 11, effect: { hunger: 30, weight: 1 } },
  // Basura: llena mucho y divierte, pero engorda.
  { id: 'food-galleta', name: 'Galleta', category: 'food', price: 3, effect: { hunger: 8, fun: 3, weight: 2 } },
  { id: 'food-chuches', name: 'Chuches', category: 'food', price: 4, effect: { hunger: 5, fun: 7, weight: 3 } },
  { id: 'food-donut', name: 'Dónut', category: 'food', price: 6, effect: { hunger: 14, fun: 6, weight: 4 } },
  { id: 'food-palomitas', name: 'Palomitas', category: 'food', price: 6, effect: { hunger: 12, fun: 6, weight: 3 } },
  { id: 'food-refresco', name: 'Refresco', category: 'food', price: 5, effect: { hunger: 6, fun: 6, weight: 4 } },
  { id: 'food-helado', name: 'Helado', category: 'food', price: 9, effect: { hunger: 14, fun: 8, weight: 4 } },
  { id: 'food-patatas', name: 'Patatas fritas', category: 'food', price: 8, effect: { hunger: 20, fun: 5, weight: 5 } },
  { id: 'food-perrito', name: 'Perrito caliente', category: 'food', price: 10, effect: { hunger: 26, fun: 4, weight: 5 } },
  { id: 'food-pizza', name: 'Pizza', category: 'food', price: 12, effect: { hunger: 32, fun: 5, weight: 6 } },
  { id: 'food-hamburguesa', name: 'Hamburguesa', category: 'food', price: 13, effect: { hunger: 36, fun: 5, weight: 7 } },
  { id: 'food-tarta', name: 'Tarta', category: 'food', price: 18, effect: { hunger: 28, fun: 12, weight: 7 } },
  { id: 'food-medicina', name: 'Medicina', category: 'food', price: 20, effect: { health: 60 } },
];

export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export const BACKGROUNDS: Record<string, string> = {
  'bg-playa': 'linear-gradient(180deg,#8FD3F4 0%,#BDE8F7 45%,#4FB3D9 46%,#7CC8E3 60%,#F3D9A4 61%,#E9C988 100%)',
  'bg-bosque': 'linear-gradient(180deg,#BFE6B5 0%,#9ED39A 40%,#5E9E5B 41%,#7DB56B 62%,#6E9E4E 63%,#5C8A40 100%)',
  'bg-espacio': 'radial-gradient(circle at 75% 20%,#6D5BA8 0,#2A2150 30%,#130F2B 70%)',
};
