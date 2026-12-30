export const base = '/demo/pulse/';
export const days = [
  { date: '2027-02-12', title: 'Viernes 12', id: 'viernes' },
  { date: '2027-02-13', title: 'Sábado 13', id: 'sabado' },
];
export const stages = ['Faro', 'Dársena'];
const colors = [
  ['#ff652f', '#470098'],
  ['#d2f45f', '#2040ce'],
  ['#ff9ede', '#931453'],
  ['#9ff6ff', '#14208f'],
  ['#ffd548', '#db225c'],
  ['#b7a7ff', '#3113b1'],
];
const artists = [
  [
    'ina-rio',
    'Ina Río',
    'Montevideo',
    'Ambient',
    'Grabó las boyas del puerto golpeando contra el muelle. Esos golpes abren la primera tarde del festival. Del resto se encargan una cinta de cuatro canales y dos sintetizadores.',
  ],
  [
    'pina-lab',
    'Piña Lab',
    'Recife',
    'Broken beat',
    'Maracatú con batería electrónica en tiempo real. Joana toca los parches y Dri recorta cada golpe detrás de la mesa. El público se mete en la mezcla con un micrófono de ambiente.',
  ],
  [
    'sena-vi',
    'Sena VI',
    'Buenos Aires',
    'Dub techno',
    'Su estudio entra en dos valijas. En una viajan los módulos rítmicos y en la otra, una cadena de ecos analógicos que devuelve cada sonido un poco más lejos.',
  ],
  [
    'cala-sur',
    'Cala Sur',
    'Valparaíso',
    'House',
    'Después de cinco años al mando de la cabina de un barco en Valparaíso, las hermanas Mora traen una selección de discos de sellos independientes del Pacífico.',
  ],
  [
    'nadir',
    'Nadir',
    'Salto',
    'Electro',
    'Un bajo que se toca con los pies y una caja de ritmos reparada por su abuelo. Nadir presenta su nuevo directo justo cuando se encienden las luces del faro.',
  ],
  [
    'zenda',
    'Zenda',
    'São Paulo',
    'Baile funk',
    'La residente de Noite Velha cierra el viernes con una sesión a tres bandejas. Los graves de São Paulo se cruzan con coros grabados durante su última visita a Montevideo.',
  ],
  [
    'orbe',
    'Orbe',
    'Punta del Este',
    'Downtempo',
    'Mica y Leo construyen cada tema alrededor de una grabación de campo. Para abrir la segunda tarde eligieron el sonido del agua en las escolleras de Punta Brava.',
  ],
  [
    'alu',
    'Alú',
    'Bogotá',
    'Cumbia digital',
    'Trabajo de archivo en la radio de su familia y años de pista en Bogotá. Alú recorre la costa caribeña con un sampler repleto de tambores y gaitas.',
  ],
  [
    'oma',
    'Oma',
    'Córdoba',
    'Deep house',
    'Oma toca los acordes en un piano eléctrico al lado de las bandejas. El sábado estrena un repertorio escrito durante su residencia de verano en la sierra.',
  ],
  [
    'cromo-5',
    'Cromo 5',
    'Lima',
    'Bass',
    'Cinco percusionistas alrededor de un secuenciador. Las frecuencias más bajas pasan por el piso de la Dársena antes de llegar a los oídos.',
  ],
  [
    'vela-x',
    'Vela X',
    'Montevideo',
    'Techno',
    'En cada ciudad invita a una artista visual a intervenir sus máquinas. En casa comparte escenario con Luz Vidal y una instalación de tubos fluorescentes sincronizados con el bombo.',
  ],
  [
    'duna',
    'Duna',
    'Rosario',
    'Breaks',
    'Duna empezó pasando discos en una pista de patinaje. En la última sesión del festival vuelve a sus raíces con una valija de vinilos de principios de los noventa.',
  ],
];

export const time = (minutes: number) => {
  const hour = Math.floor(minutes / 60) % 24;
  return String(hour).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
};

export const shows = artists.map(([id, name, origin, style, story], i) => {
  const day = days[Math.floor(i / 6)];
  const stage = stages[i % 2];
  const start = 18 * 60 + Math.floor((i % 6) / 2) * 120 + (i % 2) * 30;
  const end = start + 90;
  const [paper, ink] = colors[(i + (i >= 6 ? 3 : 0)) % colors.length];
  return {
    id,
    name,
    origin,
    style,
    story,
    day,
    stage,
    start,
    end,
    paper,
    ink,
    index: i,
    href: base + 'artistas/' + id + '/',
    period: time(start) + ' – ' + time(end),
  };
});

export type Show = (typeof shows)[number];
