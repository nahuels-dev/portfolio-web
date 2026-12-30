export const base = '/demo/pliego/';
export const courses = [
  {
    slug: 'origami',
    title: 'Papel en vuelo',
    craft: 'Origami',
    author: 'Mara Gil',
    city: 'Montevideo',
    portrait: 'mara',
    art: '',
    description:
      'Una grulla que parece flotar. Un mar de capas recortadas. Trabajamos con una sola hoja para entender cómo la luz le da volumen a cada pliegue.',
    alt: 'Grulla de papel blanco sobre olas de papel lila',
    duration: '2 horas',
    steps: [
      [
        'La base',
        'Elegí un cuadrado de 20 cm. Marcá las dos diagonales y las mitades con una plegadera. Los cuatro vértices tienen que coincidir en el centro al cerrar la base.',
      ],
      [
        'El vuelo',
        'Abrí la base y levantá las dos puntas para formar el cuello y la cola. Incliná las alas a distintas alturas y buscá la sombra de la figura sobre la mesa.',
      ],
      [
        'La escena',
        'Superponé tiras curvas de tres tonos de papel. Separalas con pequeños tacos de cartón para que las olas proyecten sombra entre sí.',
      ],
    ],
    price: 35,
    seats: 12,
    sessions: 4,
    material: 5,
    rent: 45,
    goal: 1200,
  },
  {
    slug: 'ceramica',
    title: 'Arcilla y torno',
    craft: 'Cerámica',
    author: 'Simón Ríos',
    city: 'Maldonado',
    portrait: 'simon',
    art: 'barro',
    description:
      'Una jarra y un cuenco hechos con la misma arcilla. El primer encuentro está dedicado al torno, y el segundo al asa y las terminaciones.',
    alt: 'Jarra acanalada y cuenco de arcilla',
    duration: 'Dos encuentros de 2 horas',
    steps: [
      [
        'El centro',
        'Dividí la arcilla en dos porciones. Con las manos húmedas y los codos apoyados, centramos la primera porción en el torno.',
      ],
      [
        'Paredes y curvas',
        'Abrí el centro con los pulgares y subí las paredes sin apurar el torno. Repetí el gesto en una pieza más pequeña para comparar las dos curvas.',
      ],
      [
        'El asa',
        'Con la pieza en dureza de cuero, probá la altura del asa antes de fijarla con barbotina. Las piezas quedan en el taller para la cocción.',
      ],
    ],
    price: 90,
    seats: 8,
    sessions: 3,
    material: 22,
    rent: 95,
    goal: 1500,
  },
  {
    slug: 'cianotipia',
    title: 'Herbario solar',
    craft: 'Cianotipia',
    author: 'Inés Barreto',
    city: 'Colonia',
    portrait: 'ines',
    art: 'cianotipia',
    description:
      'Con hojas y pequeños recortes de jardín armamos fotografías sin cámara. Te llevás una serie de tres láminas en azul de Prusia.',
    alt: 'Helechos blancos sobre una impresión de azul intenso',
    duration: '3 horas',
    steps: [
      [
        'La colección',
        'Elegí hojas que dejen pasar la luz de maneras distintas. Ordenalas del tallo más opaco a la lámina más transparente.',
      ],
      [
        'El contacto',
        'Distribuí las hojas sobre papel solar preparado y cubrilas con una placa transparente. Hacé una primera exposición de prueba siguiendo las indicaciones del papel.',
      ],
      [
        'La serie',
        'Cambiá una sola hoja de lugar en cada copia. Compará las siluetas una vez secas y ordená las piezas en un tríptico.',
      ],
    ],
    price: 48,
    seats: 10,
    sessions: 3,
    material: 9,
    rent: 50,
    goal: 1100,
  },
];
export type Course = (typeof courses)[number];
export const courseURL = (course: Course) => base + 'talleres/' + course.slug + '/';
export const studioURL = (course: Course) => base + 'estudio/?taller=' + course.slug;
export const photo = (id: string) => '/media/project-pliego' + (id ? '-' + id : '') + '.webp';
export const currency = (n: number) =>
  (n < 0 ? '−' : '') + 'US$ ' + Math.abs(n).toLocaleString('en-US').replaceAll(',', '.');
export type Plan = Pick<
  Course,
  'title' | 'slug' | 'price' | 'seats' | 'sessions' | 'material' | 'rent' | 'goal'
>;
export function calculate(p: Plan) {
  const attendance = p.seats * p.sessions;
  const revenue = p.price * attendance;
  const costs = p.rent * p.sessions + p.material * attendance;
  const suggested = Math.ceil((p.goal + costs) / attendance);
  return { revenue, costs, net: revenue - costs, suggested };
}
