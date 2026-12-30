export const base = '/demo/forma/';
export const image = (name: string) => '/demos/forma/' + name + '.webp';
export const works = [
  {
    id: 'loma',
    name: 'Casa Loma',
    year: 2026,
    place: 'Punta Ballena',
    type: 'Vivienda',
    material: 'Hormigón visto y roble',
    outside: 'Casa baja de hormigón y madera, frente a una piscina entre pinos',
    inside: 'Estar con sillones de lino y vigas de hormigón frente al jardín',
    line: 'Una cubierta entre los pinos.',
    description:
      'La huella de la casa sigue una curva de nivel. Un alero de tres metros prolonga el estar hasta el agua y deja que el sol bajo del invierno llegue al fondo de la sala.',
    measure: [12, 6, 8, 10],
    rooms: [
      [
        'Estar y cocina',
        'Dos paños corredizos desaparecen detrás de la biblioteca. En verano la mesa queda entre el estar y el jardín.',
      ],
      [
        'Núcleo de servicios',
        'Un muro de roble oculta la despensa, el lavadero y el baño de visitas. La luz entra por arriba.',
      ],
      [
        'Dormitorios',
        'Las celosías de madera permiten graduar el sol de la tarde sin perder la vista hacia los pinos.',
      ],
    ],
  },
  {
    id: 'taller',
    name: 'Taller Sur',
    year: 2025,
    place: 'Montevideo',
    type: 'Atelier',
    material: 'Ladrillo y acero',
    outside: 'Taller de ladrillo calado con una esquina curva bajo un jacarandá',
    inside: 'Mesas y piezas de cerámica en el taller con luz filtrada entre ladrillos',
    line: 'El ladrillo como filtro de luz.',
    description:
      'En una esquina del barrio Sur trabajan cuatro ceramistas. Una segunda piel de ladrillo deja pasar la brisa y dibuja una trama de luz que se desplaza sobre las mesas durante el día.',
    measure: [5, 8, 4, 8],
    rooms: [
      [
        'Sala de exposición',
        'La esquina curva recibe las piezas terminadas. Las vitrinas bajas se mueven para liberar la sala durante las muestras.',
      ],
      [
        'Mesas de trabajo',
        'Una ventana alta ilumina la arcilla sin deslumbrar. Las mesas se agrupan en el centro para los talleres colectivos.',
      ],
      [
        'Zona de hornos',
        'El extremo del predio concentra la cocción, el secado y un acceso independiente para los proveedores.',
      ],
    ],
  },
  {
    id: 'costa',
    name: 'Casa Médano',
    year: 2024,
    place: 'La Pedrera',
    type: 'Vivienda',
    material: 'Pino y acero galvanizado',
    outside: 'Refugio elevado de madera negra entre médanos frente al Atlántico',
    inside: 'Comedor de madera clara con un ventanal frente al mar',
    line: 'Vivir por encima de la arena.',
    description:
      'Seis pares de pilotes sostienen la casa sobre el médano. La arena sigue su curso por debajo y una única rampa salva la altura entre el sendero y la puerta de entrada.',
    measure: [4, 8, 6, 6],
    rooms: [
      [
        'Acceso',
        'Un pequeño vestíbulo protegido del viento del sudeste deja lugar para guardar las tablas y secar los trajes.',
      ],
      [
        'Comedor',
        'Una ventana corrida a la altura de la mesa enmarca el horizonte. El revestimiento de pino continúa por el cielorraso.',
      ],
      [
        'Refugio',
        'Las camas se integran al espesor del mueble perimetral y se cierran con paneles corredizos para ganar espacio.',
      ],
    ],
  },
];
export type Work = (typeof works)[number];
export const area = ({ measure: [a, b, c, depth] }: Work) => (a + b + c) * depth;
export const path = (work: Work) => base + work.id + '/';
