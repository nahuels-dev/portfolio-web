export const prints = [
  {
    id: 'citrico',
    note: 'Dibujamos la rama que se asoma al patio del taller. Las rayas del mantel trepan hasta tocar el último limón.',
    paper: '#fff4bf',
    name: 'Limonero',
    category: 'Cocina',
    alt: 'Limones amarillos sobre azul eléctrico',
  },
  {
    id: 'salto',
    note: 'Un leopardo cruza la hoja de punta a punta. Recortamos el salto en papel y pintamos cada mancha con pincel.',
    paper: '#ffd0b6',
    name: 'En el aire',
    category: 'Fauna',
    alt: 'Leopardo saltando sobre rojo bermellón',
  },
  {
    id: 'flora',
    note: 'Una amapola de cinco pétalos ocupa casi todo el cuadro. Dejamos un poco de rosa entre los pétalos para que respire.',
    paper: '#ffd1e0',
    name: 'Amapola',
    category: 'Naturaleza',
    alt: 'Flor naranja con tallo negro sobre fondo rosa',
  },
  {
    id: 'noche',
    note: 'El gato del vecino se queda hasta tarde entre las plantas. Solo la luna y dos ojos amarillos lo delatan.',
    paper: '#e1d7ff',
    name: 'Trasnoche',
    category: 'Fauna',
    alt: 'Gato negro y luna entre hojas violetas',
  },
  {
    id: 'bahia',
    note: 'El camino baja por la sombra de los pinos y termina en la playa. Tres veleros blancos marcan la línea del viento.',
    paper: '#d0efdb',
    name: 'La bahía',
    category: 'Naturaleza',
    alt: 'Playa de agua turquesa entre pinos',
  },
  {
    id: 'cafe',
    note: 'La charla se alargó y llegó otra ronda. La curva del vapor contrasta con los cuadros del mantel.',
    paper: '#dde1ff',
    name: 'Sobremesa',
    category: 'Cocina',
    alt: 'Café en taza azul sobre un mantel a cuadros',
  },
];
export const sizes = [
  { label: '20 × 30 cm', price: 790 },
  { label: '30 × 45 cm', price: 1190 },
  { label: '40 × 60 cm', price: 1650 },
];
export type Print = (typeof prints)[number];
export type Item = { print: Print; size: number; quantity: number };
export const money = (value: number) => '$ ' + value.toLocaleString('es-UY');
export const photo = (print: Print) => '/demos/tinta/' + print.id + '.webp';
export const base = '/demo/tinta/';
export const collection = base + 'coleccion/';
export const wallUrl = base + 'pared/';
export const workshop = base + 'taller/';
export const detail = (print: Print) => collection + print.id + '/';
