export const home = '/demo/chispa/';
export const calendar = home + 'calendario/';
export const library = home + 'coleccion/';
export const dayId = (day: number) => String(day).padStart(2, '0');
export const giftPath = (day: number) => home + 'regalo/' + dayId(day) + '/';
export const illustration = (day: number, snow = false) =>
  '/demos/chispa/' + (snow ? 'nieve/' : 'fuego/') + dayId(day) + '.webp';

const pieces = [
  ['Molinete', 'Una estrella de papel plegado para pegar sobre tus fotos de fin de año.'],
  ['Ventanas', 'Repetí el módulo de arcos para armar un papel de regalo de borde a borde.'],
  ['Sobremesa', 'Cinco tonos de café y cereza para la carta de un bar de barrio.'],
  ['Medianoche', 'Un paisaje de dunas y luna llena para la portada de una lista de canciones.'],
  ['Nudo', 'Un lazo de cintas con dos puntas largas para cerrar una invitación digital.'],
  ['Almendras', 'Un mosaico de hojas enfrentadas para estampar en tela o envolver un libro.'],
  [
    'Papel manteca',
    'Una combinación de tintas suaves y una sombra profunda para una revista de cocina.',
  ],
  ['Contraluz', 'Un sol que se parte en franjas al tocar el mar. Usalo de fondo para una postal.'],
  ['Mandarina', 'Una rodaja de cítrico con ocho gajos para sumar a una etiqueta.'],
  ['Paño', 'Un tejido de tiras cruzadas para repetir sobre el dorso de una tarjeta.'],
  ['Pileta', 'Una gama de azules y amarillos para el afiche de una fiesta al sol.'],
  ['Escaleras', 'Un recorrido de peldaños y arcos para ilustrar la tapa de un cuaderno.'],
  ['Trébol', 'Una flor de cuatro corazones que podés recortar para una calcomanía.'],
  ['Vaivén', 'Arcos concéntricos que se encadenan al repetir el módulo en ambos ejes.'],
  ['Guinda', 'Vinos, verdes y un color de papel para probar en una etiqueta de conservas.'],
  ['Ramal', 'Una rama de hojas a dos tintas para imprimir en el frente de una bolsa.'],
  ['Caramelo', 'Un caramelo envuelto con extremos en abanico para decorar un menú de postres.'],
  ['Vitral', 'Un módulo de rombos y cuadrados girados para cubrir una guarda o un zócalo.'],
  ['Hielo seco', 'Cinco tonos de noche y vapor para vestir el cartel de un recital.'],
  ['Resonancia', 'Un disco de líneas onduladas que funciona como portada de un pódcast.'],
  ['Roseta', 'Una insignia con borde festoneado y centro abierto para colocar tus iniciales.'],
  ['Gotas', 'Un mosaico de gotas giratorias para imprimir a gran escala sobre un mantel.'],
  ['Nochebuena', 'Una tinta oscura y cuatro tonos festivos para combinar en una invitación.'],
  ['Brindis', 'Dos copas inclinadas para despedir el año con una postal compartida.'],
] as const;
const inks = [
  ['#471032', '#f54738', '#ffc6cd', '#ffdb67', '#fff8e2'],
  ['#112f42', '#02796a', '#98d5bb', '#ff8760', '#fcf6cf'],
  ['#380f21', '#981a40', '#d16349', '#eda18a', '#f6e0c2'],
  ['#210e3e', '#5141ab', '#ad86dd', '#ffd663', '#ffeece'],
  ['#291c3f', '#e43655', '#ffc2d4', '#f19f33', '#fff0c9'],
  ['#20331e', '#286551', '#a9ce78', '#f04b2a', '#f7efd2'],
  ['#342fc1', '#338ad7', '#9cdaef', '#ffd155', '#fffbe4'],
  ['#022b36', '#126152', '#aa2731', '#eb7078', '#fff2d5'],
  ['#121132', '#494cd4', '#a695ec', '#91f3e1', '#faf8fc'],
  ['#1a382f', '#bf2e24', '#f17950', '#e9be62', '#fff5e8'],
];

const types = ['Calcomanía', 'Patrón', 'Paleta', 'Lámina'];
const paletteIds = [0, 1, 2, 3, 4, 5, 4, 0, 5, 3, 6, 1, 6, 0, 7, 5, 7, 6, 8, 4, 8, 2, 9, 9];
export const gifts = pieces.map(([name, description], index) => ({
  name,
  description,
  day: index + 1,
  kind: types[index % 4],
  inks: inks[paletteIds[index]],
}));
export type Gift = (typeof gifts)[number];
export function palette(gift: Gift, offset: number) {
  return gift.inks.map((_, i) => gift.inks[(i + offset) % gift.inks.length]);
}
