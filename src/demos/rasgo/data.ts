export const home = '/demo/rasgo/';
export const shop = home + 'tienda/';
export const book = home + 'lookbook/';
export const image = (id: string, small = false) =>
  '/demos/rasgo/' + id + (small ? '-sm' : '') + '.webp';
export const money = (n: number) => '$ ' + n.toLocaleString('es-UY');
export const looks = [
  {
    photo: 'dia',
    alt: 'Remera cruda con la estampa de un caballo negro sobre un jean grafito',
    name: 'Galope',
    description:
      'El ruedo cubre los bolsillos delanteros. Con la remera por fuera, la manga ancha termina justo en el codo.',
  },
  {
    photo: 'noche',
    alt: 'Modelo de espaldas con la remera negra de escorpión y una cadena de plata',
    name: 'Pinza',
    description:
      'El escorpión va de hombro a hombro. Dejamos el frente liso y pasamos toda la tinta a la espalda.',
  },
  {
    photo: 'deriva',
    alt: 'Modelo sentado con buzo gris y jean ancho de lavado negro',
    name: 'Pulso',
    description:
      'El puño del buzo recoge la manga. El jean se abre desde la cadera y sobra tela sobre las zapatillas.',
  },
];
const tops = ['S', 'M', 'L', 'XL'];
export const products = [
  {
    id: 'galope',
    name: 'Remera Galope',
    group: 'Remeras',
    color: 'Crudo',
    price: 1890,
    look: looks[0],
    alt: 'Remera cruda con un caballo negro al frente',
    details:
      'Jersey de algodón pesado, manga al codo y costura de hombro caída. La estampa del frente conserva el grano de la fotocopia original.',
    sizes: tops,
    widths: [55, 58, 61, 64],
    lengths: [69, 72, 75, 78],
    care: 'Lavala del revés con colores claros. Evitá pasar la plancha por la estampa.',
  },
  {
    id: 'pinza',
    name: 'Remera Pinza',
    group: 'Remeras',
    color: 'Negro lavado',
    price: 1990,
    look: looks[1],
    alt: 'Espalda de la remera negra con un escorpión naranja',
    details:
      'Algodón de lavado oscuro con cuello de rib y manga ancha. El escorpión está estampado a una tinta en la espalda.',
    sizes: tops,
    widths: [55, 58, 61, 64],
    lengths: [69, 72, 75, 78],
    care: 'Lavala del revés en agua fría. Secala a la sombra para cuidar el color.',
  },
  {
    id: 'pulso',
    name: 'Buzo Pulso',
    group: 'Buzos',
    color: 'Gris melange',
    price: 3490,
    look: looks[2],
    alt: 'Buzo gris con capucha y estampa negra',
    details:
      'Frisa gruesa de algodón, capucha doble y bolsillo canguro. El corte deja lugar para una remera ancha debajo.',
    sizes: tops,
    widths: [59, 62, 65, 68],
    lengths: [66, 69, 72, 75],
    care: 'Usá un ciclo suave y dejalo secar extendido para que conserve la forma.',
  },
  {
    id: 'asfalto',
    name: 'Jean Asfalto',
    group: 'Jeans',
    color: 'Grafito',
    price: 3890,
    look: looks[2],
    alt: 'Jean grafito de pierna ancha y costuras claras',
    details:
      'Denim rígido con lavado a la piedra, tiro medio y cinco bolsillos. La pierna recta mantiene el ancho hasta el ruedo.',
    sizes: ['38', '40', '42', '44', '46'],
    widths: [37, 39, 41, 43, 45],
    lengths: [102, 104, 106, 108, 110],
    care: 'Lavalo con colores oscuros y dejalo secar del revés, sin secadora.',
  },
];
export type Garment = (typeof products)[number];
export const detail = (item: Garment) => shop + item.id + '/';
