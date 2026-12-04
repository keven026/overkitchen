// Constantes do jogo. Ajuste aqui sem mexer nos sistemas.
export const ROOM = { width: 12, depth: 9 };

export const CAMERA = { azimuthDeg: 45, elevationDeg: 35.264, margin: 1.04 }; // isométrica verdadeira

export const PLAYER = {
  radius: 0.34,
  walkSpeed: 3.2,
  runSpeed: 5.0,
  acceleration: 16,
  reach: 0.75,
};

export const PLAYERS = [
  { name: 'Chef 1', color: 0xff6b57, skin: 0xffc9a3, hair: 0x5a3220, spawn: { x: -2.6, z: 2.0 } },
  { name: 'Chef 2', color: 0x17a69a, skin: 0xa86a45, hair: 0x241713, spawn: { x: 2.2, z: 2.0 } },
];

export const PERFORMANCE = {
  maxPixelRatio: 1.75,
  minPixelRatio: 1,
  shadowMapSize: 1024,
};

// Cada estação ocupa uma célula de 1x1. x/z = centro. face = lado para onde a frente aponta.
export const STATIONS = [
  // parede do fundo
  { type: 'counter', x: -5.5, z: -4, face: 'south' },
  { type: 'fridge',  x: -4.5, z: -4, face: 'south' },
  { type: 'counter', x: -3.5, z: -4, face: 'south' },
  { type: 'stove',   x: -2.5, z: -4, face: 'south', cookware: 'pan' },
  { type: 'stove',   x: -1.5, z: -4, face: 'south', cookware: 'pot' },
  { type: 'counter', x: -0.5, z: -4, face: 'south' },
  { type: 'oven',    x:  0.5, z: -4, face: 'south' },
  { type: 'counter', x:  1.5, z: -4, face: 'south' },
  { type: 'sink',    x:  2.5, z: -4, face: 'south' },
  { type: 'plates',  x:  3.5, z: -4, face: 'south' },
  { type: 'counter', x:  4.5, z: -4, face: 'south' },
  { type: 'counter', x:  5.5, z: -4, face: 'south' },
  // parede esquerda
  { type: 'counter', x: -5.5, z: -3, face: 'east' },
  { type: 'crate',   x: -5.5, z: -2, face: 'east', food: 'tomato' },
  { type: 'crate',   x: -5.5, z: -1, face: 'east', food: 'lettuce' },
  { type: 'crate',   x: -5.5, z:  0, face: 'east', food: 'bun' },
  { type: 'counter', x: -5.5, z:  1, face: 'east' },
  { type: 'trash',   x: -5.5, z:  2, face: 'east' },
  // ilha central
  { type: 'board',    x: -1.5, z: -0.8, face: 'south', food: 'tomato' },
  { type: 'board',    x: -0.5, z: -0.8, face: 'south', food: 'lettuce' },
  { type: 'assembly', x:  0.5, z: -0.8, face: 'south', food: 'burger' },
  { type: 'assembly', x:  1.5, z: -0.8, face: 'south', food: 'pizza' },
  // ilha da frente
  { type: 'counter', x: -1.5, z: 2, face: 'south' },
  { type: 'counter', x: -0.5, z: 2, face: 'south', food: 'bun' },
  { type: 'counter', x:  0.5, z: 2, face: 'south', food: 'salad' },
  // lateral direita: entrega
  { type: 'delivery', x: 5.5, z: -1, face: 'west' },
  { type: 'delivery', x: 5.5, z:  0, face: 'west' },
  { type: 'counter',  x: 5.5, z:  1, face: 'west', food: 'salad' },
];

export const STATION_LABELS = {
  counter: 'Bancada', fridge: 'Geladeira', stove: 'Fogão', oven: 'Forno de pizza', sink: 'Pia',
  plates: 'Pratos', crate: 'Caixa de ingredientes', trash: 'Lixeira', board: 'Tábua de corte',
  assembly: 'Área de montagem', delivery: 'Balcão de entrega',
};
