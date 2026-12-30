export const root = '/demo/relevo/';
export const inbox = root + 'bandeja/';
export const sources = root + 'fuentes/';
export const tickets = [
  {
    id: 'envios',
    title: 'Envío al interior',
    channel: 'Chat',
    question: '¿Hacen envíos a Salto? ¿Cuánto tardan?',
    source: 'Envíos nacionales',
    policy:
      'Hacemos envíos a todo Uruguay. Al interior, el pedido llega entre 3 y 5 días hábiles después de la compra.',
    team: 'Logística',
  },
  {
    id: 'cambios',
    title: 'Cambio de talle',
    channel: 'Correo',
    question: 'Ayer recibí una campera y me queda grande. ¿Cómo la cambio?',
    source: 'Cambios en tienda',
    policy:
      'Podés cambiar el talle en cualquier local dentro de los 30 días de la compra. Llevá la prenda con su etiqueta y el comprobante.',
    team: 'Posventa',
  },
  {
    id: 'retiros',
    title: 'Retiro en tienda',
    channel: 'Chat',
    question: '¿Puede ir mi hermana a retirar mi pedido?',
    source: 'Retiro por terceros',
    policy:
      'Otra persona puede retirar tu pedido con el código que recibiste por correo. En el local también le vamos a pedir que muestre su documento.',
    team: 'Sucursal',
  },
  {
    id: 'pagos',
    title: 'Cobro duplicado',
    channel: 'Correo',
    question: 'Me cobraron dos veces el mismo pedido. ¿Me pueden devolver la diferencia?',
    source: 'Revisión de cargos',
    policy:
      'El equipo de pagos tiene que revisar los cargos antes de confirmar una devolución. Con el número de pedido podemos iniciar la revisión.',
    team: 'Pagos',
  },
];
export type Ticket = (typeof tickets)[number];
export const tones = ['Cercano', 'Directo', 'Formal'] as const;
export type Tone = (typeof tones)[number];
export const caseLink = (ticket: Ticket) => inbox + '?caso=' + ticket.id;
export const sourceLink = (ticket: Ticket) => sources + '?fuente=' + ticket.id;
export const statuses = ['Pendiente', 'Respondida', 'Derivada'] as const;
export const suggestion = (policy: string, tone: Tone) => {
  if (tone === 'Directo') return policy;
  if (tone === 'Formal') return 'Buen día. ' + policy + ' Quedamos a disposición.';
  return '¡Hola! ' + policy + ' Si te queda alguna duda, escribinos.';
};
