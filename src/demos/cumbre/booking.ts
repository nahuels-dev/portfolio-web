import { displayDate, localDate } from '../date';
import { cabins, experiences } from './data';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const cacheKey = 'cumbre-trip';
function readPlan() {
  try {
    return new URLSearchParams(sessionStorage.getItem(cacheKey) ?? '');
  } catch {
    return new URLSearchParams();
  }
}

export function setupBooking() {
  const plan = readPlan();
  const form = document.querySelector<HTMLFormElement>('#reserva');
  const options = experiences.slice(1);
  const inputs = Array.from(document.querySelectorAll<HTMLInputElement>('#extras input'));
  const extras = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-extra]'));

  function persist() {
    try {
      sessionStorage.setItem(cacheKey, plan.toString());
    } catch {
      /* El plan sigue disponible en esta página si el navegador bloquea el almacenamiento. */
    }
  }
  function pricePerPerson() {
    return options.reduce((sum, option) => (plan.has(option.image) ? sum + option.price : sum), 0);
  }
  function toggleExtra(name: string) {
    if (plan.has(name)) plan.delete(name);
    else plan.set(name, '1');
    persist();
  }
  function syncItinerary() {
    extras.forEach((button) => {
      const name = button.dataset.extra!;
      const selected = plan.has(name);
      button.setAttribute('aria-pressed', String(selected));
      button.textContent = selected ? 'Quitar de mi estadía' : 'Sumar a mi estadía';
      document.querySelector<HTMLElement>(`[data-activity="${name}"]`)!.hidden = !selected;
    });
    document.querySelector('#subtotal')!.textContent = 'USD ' + pricePerPerson();
  }
  if (!(form instanceof HTMLFormElement)) {
    extras.forEach((button) => {
      button.onclick = () => {
        toggleExtra(button.dataset.extra!);
        syncItinerary();
      };
    });
    syncItinerary();
    return;
  }
  const arrival = form.querySelector<HTMLInputElement>('#arrival')!;
  const departure = form.querySelector<HTMLInputElement>('#departure')!;
  const guests = form.querySelector<HTMLSelectElement>('#guests')!;
  const error = form.querySelector<HTMLElement>('[role=alert]')!;
  const availability = document.querySelector<HTMLElement>('#availability')!;
  const booking = document.querySelector<HTMLDialogElement>('#booking')!;
  const bookingButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cabin]'));
  const detail = cabins.find(
    (c) => c.slug === document.querySelector<HTMLElement>('[data-stay]')?.dataset.stay,
  );
  const nights = () => (departure.valueAsNumber - arrival.valueAsNumber) / 86400000;
  const party = () => guests.selectedOptions[0].textContent;
  const total = (cabin: (typeof cabins)[number]) =>
    nights() * cabin.price + pricePerPerson() * Number(guests.value);
  const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const confirm = booking.querySelector<HTMLButtonElement>('#confirm')!;
  const extraOptions = booking.querySelector<HTMLElement>('#extras')!;
  const message = booking.querySelector<HTMLElement>('#message')!;
  let chosen = cabins[0];

  arrival.min = localDate();
  if ((plan.get('from') ?? '') >= arrival.min) {
    arrival.value = plan.get('from')!;
    departure.value = plan.get('to')!;
  } else {
    arrival.value = localDate(7);
    departure.value = localDate(10);
  }
  guests.value = plan.get('guests') ?? '2';
  if (!guests.value) guests.value = '2';
  inputs.forEach((input) => (input.checked = plan.has(input.value)));
  function search() {
    departure.min = arrival.value || arrival.min;
    const valid = arrival.validity.valid && departure.validity.valid && nights() > 0;
    error.hidden = valid;
    const duration = `${nights()} ${nights() === 1 ? 'noche' : 'noches'} para ${party()}`;
    const extra = pricePerPerson() * Number(guests.value);
    let summary = valid
      ? `${duration}. ${extra ? `Incluye USD ${extra} de actividades. ` : ''}Disponibilidad simulada.`
      : 'Revisá las fechas para ver alojamientos.';
    if (valid) {
      plan.set('from', arrival.value);
      plan.set('to', departure.value);
      plan.set('guests', guests.value);
      persist();
    }
    if (detail) {
      const fits = detail.guests >= Number(guests.value);
      submit.disabled = !valid || !fits;
      if (valid) {
        summary = fits
          ? `USD ${total(detail)} por ${summary}`
          : `${detail.name} admite hasta ${detail.guests} personas. Cambiá el grupo o elegí otra cabaña.`;
      }
    }
    availability.textContent = summary;
    bookingButtons.forEach((button, i) => {
      const c = cabins[i];
      button.closest('article')!.hidden = !valid || c.guests < Number(guests.value);
      if (valid) button.querySelector('b')!.textContent = 'Reservar por USD ' + total(c);
    });
    ScrollTrigger.refresh();
    return valid;
  }
  function setPrice() {
    booking.querySelector('#total')!.textContent = 'Total USD ' + total(chosen);
  }
  function open(cabin: (typeof cabins)[number]) {
    chosen = cabin;
    booking.querySelector('#booking-title')!.textContent = 'Cabaña ' + chosen.name;
    booking.querySelector('#dates')!.textContent =
      `${displayDate(arrival.value)} al ${displayDate(departure.value)} · ${party()} · ${nights()} × USD ${chosen.price}`;
    extraOptions.hidden = false;
    message.textContent = 'Esta demo no genera reservas ni cobros reales.';
    confirm.textContent = 'Simular reserva';
    setPrice();
    booking.showModal();
  }
  form.oninput = search;
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!search()) return;
    if (detail) {
      if (!submit.disabled) open(detail);
    } else document.querySelector('#cabanas')!.scrollIntoView();
  };
  bookingButtons.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (search()) open(cabins[i]);
      }),
  );
  confirm.onclick = () => {
    if (extraOptions.hidden) return booking.close();
    extraOptions.hidden = true;
    message.textContent = 'Simulación completa. No se realizó una reserva ni un cobro.';
    confirm.textContent = 'Listo';
  };
  inputs.forEach(
    (input) =>
      (input.onchange = () => {
        toggleExtra(input.value);
        setPrice();
        search();
      }),
  );
  search();
}
