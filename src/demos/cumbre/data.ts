export const root = '/demo/cumbre/';
export const cabinPath = (cabin: { slug: string }) => root + 'cabanas/' + cabin.slug + '/';
export const cabins = [
  {
    name: 'Lago',
    photo: 'lago',
    slug: 'lago',
    guests: 2,
    price: 145,
    detail: 'Un refugio de madera para dos, con cama en el entrepiso y acceso directo a la costa.',
    headline: 'Al borde del agua',
    story:
      'A primera hora, el reflejo del lago se cuela por el frente de vidrio y llega hasta la cama. Una escalera baja al living con hogar a leña y del deck sale el camino de piedras al muelle.',
    rooms: 'Una cama doble en el entrepiso y un baño en planta baja.',
    feature: 'Deck privado, hogar a leña y cocina con horno.',
    area: 48,
    distance: 180,
    location:
      'Desde recepción, seguí por las pasarelas de madera en dirección al lago. La cabaña está al final del camino, antes del muelle.',
    x: 20,
    y: 64,
  },
  {
    name: 'Bosque',
    photo: 'bosque',
    slug: 'bosque',
    guests: 4,
    price: 195,
    detail:
      'Dos dormitorios entre los árboles y una tina caliente al aire libre para cerrar el día.',
    headline: 'Entre los coihues',
    story:
      'Las puertas de vidrio se deslizan hasta juntar el comedor con la galería. Después de caminar por los senderos, llená la tina de madera. El techo de la galería la protege hasta en los días de lluvia.',
    rooms: 'Una habitación matrimonial, otra con dos camas individuales y un baño.',
    feature: 'Tina exterior, galería cubierta y cocina con horno.',
    area: 76,
    distance: 320,
    location:
      'Tomá el camino central. Pasado el desvío a la costa, un sendero corto bordea los coihues y termina en la galería.',
    x: 50,
    y: 42,
  },
  {
    name: 'Mirador',
    photo: 'cumbre',
    slug: 'mirador',
    guests: 6,
    price: 280,
    detail: 'Tres dormitorios, hogar a leña y una terraza con vista abierta a la Cordillera.',
    headline: 'Sobre el valle',
    story:
      'La casa más alta del predio mira al oeste. Hay lugar para seis alrededor de la mesa y una terraza que da la vuelta al living para seguir la última luz del día.',
    rooms: 'Un dormitorio en suite, dos habitaciones dobles y un segundo baño.',
    feature: 'Terraza panorámica, cocina con isla y parrilla cubierta.',
    area: 124,
    distance: 540,
    location:
      'Desde el cruce de los coihues, seguí la curva de la ladera hasta el portón de piedra. El camino vehicular llega a la terraza.',
    x: 82,
    y: 23,
  },
];
export const experiences = [
  {
    name: 'Desayuno de campo',
    time: '08 a 10 h',
    image: 'desayuno',
    price: 0,
    copy: 'Pan de masa madre, dulce de frutos del bosque y café recién molido. Te dejamos una canasta en la puerta de la cabaña cada mañana.',
    meeting: 'En tu cabaña',
    note: 'Dejá la canasta en el deck al terminar. La pasamos a buscar al mediodía.',
  },
  {
    name: 'Bosque de coihues',
    time: '10 a 13 h',
    image: 'sendero',
    price: 32,
    copy: 'Una caminata de cuatro kilómetros con guía local. El sendero cruza el bosque húmedo y termina en un mirador sobre el lago.',
    meeting: 'Salida desde recepción',
    note: 'Llevá calzado para caminar y una botella de agua. Hacemos una pausa en el mirador antes de volver.',
  },
  {
    name: 'Remar al atardecer',
    time: '17 a 19 h',
    image: 'kayak',
    price: 45,
    copy: 'Salimos del muelle en kayaks dobles con un guía y bordeamos la costa hasta una pequeña bahía. Incluye equipo y una merienda.',
    meeting: 'Encuentro en el muelle',
    note: 'Llegá quince minutos antes para ajustar el chaleco y elegir tu remo. La salida depende del viento.',
  },
];
