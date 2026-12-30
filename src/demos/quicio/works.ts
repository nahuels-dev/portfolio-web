export const base = '/demo/quicio/';
export const url = (slug: string) => base + slug + '/';
export const photo = (id: string) => '/demos/quicio/' + id + '.webp';
export const number = (n: number) => String(n).padStart(2, '0');

export const works = [
  {
    id: 'barranca',
    name: 'Biblioteca Barranca',
    place: 'Rosario',
    kind: 'Lectura',
    title: 'Leer junto al río',
    brief:
      'La escalinata toma el desnivel de la barranca y lo convierte en una pequeña plaza. Desde la vereda se ve el movimiento de los lectores detrás del vidrio.',
    study:
      'El volumen superior avanza sobre el acceso. Su sombra permite que las mesas lleguen hasta la ventana sin recibir el sol de lleno.',
    exterior: 'Esquina de hormigón en voladizo sobre una escalinata y una fachada de vidrio',
    interior: 'Mesas de lectura junto a un ventanal corrido',
  },
  {
    id: 'auditorio',
    name: 'Sala Sur',
    place: 'Montevideo',
    kind: 'Música',
    title: 'Una curva hacia la sala',
    brief:
      'La fachada acompaña el giro de la calle. Donde el muro se separa del suelo queda un umbral cubierto para esperar el comienzo de la función.',
    study:
      'La curva continúa adentro, esta vez en las filas de butacas. El pasillo lateral permite llegar a cada fila sin cruzar por delante del escenario.',
    exterior: 'Acceso oscuro en un muro curvo de hormigón claro',
    interior: 'Filas de butacas negras frente al escenario',
  },
  {
    id: 'claustro',
    name: 'Patio del Este',
    place: 'Colonia',
    kind: 'Encuentro',
    title: 'Un árbol en el centro',
    brief:
      'El patio se trazó alrededor de un árbol. Los arcos enmarcan una vista distinta de la copa a cada paso por la galería.',
    study:
      'El espesor de los muros se percibe desde el corredor. De mañana, la luz entra en franjas largas que se acortan hasta el mediodía.',
    exterior: 'Árbol solitario en el patio rodeado de arcos',
    interior: 'Corredor abierto con una sucesión de arcos y sombras sobre el piso',
  },
  {
    id: 'anillo',
    name: 'Mirador Anillo',
    place: 'La Paloma',
    kind: 'Paisaje',
    title: 'El horizonte entero',
    brief:
      'Sobre las dunas, un anillo se apoya en pocos pilares. Se puede caminar bajo la estructura y seguir viendo el mar entre los apoyos.',
    study:
      'Arriba, la abertura continua deja a la vista la línea del agua. Desde abajo, el vacío del centro recorta un círculo de cielo.',
    exterior: 'Mirador circular levantado sobre pilares en las dunas',
    interior: 'Vista hacia el cielo a través del centro del anillo',
  },
  {
    id: 'piscina',
    name: 'Piscina de la Costa',
    place: 'Maldonado',
    kind: 'Deporte',
    title: 'Una línea de sombra',
    brief:
      'Junto al borde largo de la piscina, una cubierta protege los bancos y el camino a los vestuarios. El reflejo del pabellón marca el largo de la pileta.',
    study:
      'El recorrido de los nadadores y la espera de los acompañantes se cruzan bajo el alero. La cubierta baja mantiene la vista al nivel del agua.',
    exterior: 'Pabellón horizontal reflejado en el agua de la piscina',
    interior: 'Carriles de natación vistos desde los bancos bajo el alero de hormigón',
  },
  {
    id: 'taller',
    name: 'Taller Norte',
    place: 'Paysandú',
    kind: 'Escultura',
    title: 'La luz sobre la piedra',
    brief:
      'La abertura del frente admite el paso de grandes bloques de piedra. El trabajo fino sucede al fondo, bajo una cubierta en dientes de sierra.',
    study:
      'Los paños traslúcidos reparten la luz sobre las mesas y las piezas en proceso. El piso queda libre para mover las esculturas y mirarlas desde lejos.',
    exterior: 'Portón de metal y cubierta en dientes de sierra sobre una nave de hormigón',
    interior: 'Esculturas de piedra bajo los lucernarios del taller',
  },
  {
    id: 'delta',
    name: 'Archivo Delta',
    place: 'Tigre',
    kind: 'Conservación',
    title: 'Ordenar la luz',
    brief:
      'En la esquina del archivo, las aletas de hormigón protegen el papel de la luz directa. Al doblar la calle, el frente parece abrirse entre las piezas verticales.',
    study:
      'La escalera ocupa el borde del edificio. Los descansos reciben la luz que se filtra entre las aletas y dejan las salas de guarda en el centro de la planta.',
    exterior: 'Aletas verticales de hormigón que protegen la esquina del archivo',
    interior: 'Escalera de hormigón iluminada por ventanas verticales',
  },
];
