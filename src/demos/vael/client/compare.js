import { gsap } from 'gsap';
import { asset } from '../paths.mjs';
import { cars } from '../cars.mjs';
import { comparisonData } from '../specifications.mjs';
import { enhanceSelect, modelOption } from './select';
import { format, messages } from '../messages.mjs';

function settle(targets, from, options = {}) {
  gsap.fromTo(targets, from, {
    y: 0,
    opacity: 1,
    duration: 0.4,
    ease: 'power3.out',
    overwrite: true,
    clearProps: 'transform,opacity',
    ...options,
  });
}

export function createComparison(section, menu, reduced) {
  const fields = [...section.querySelectorAll('select')];
  const photos = section.querySelectorAll('.compare-photos a');
  const rows = section.querySelector('tbody');
  const filter = section.querySelector('#differences');
  const swap = section.querySelector('#swap');
  const count = section.querySelector('#difference-count');
  const status = section.querySelector('[role="status"]');
  const refresh = fields.map(enhanceSelect);
  const selection = (field) => cars.find((car) => car.id === field.value);
  let pair = fields.map(selection);

  function filterRows() {
    const visible = !reduced.matches && rows.getBoundingClientRect().top < innerHeight;
    const before = visible && Array.from(rows.rows, (row) => row.offsetHeight);
    for (const row of rows.rows) row.hidden = filter.checked && row.classList.contains('equal');
    if (!visible) return;

    const after = Array.from(rows.rows, (row) => row.offsetHeight);
    let offset = 0;
    after.forEach((height, index) => {
      if (height && !before[index]) settle(rows.rows[index], { opacity: 0, y: 0 }, { delay: 0.1 });
      else if (height && offset) settle(rows.rows[index], { y: offset });
      offset += before[index] - height;
    });
    if (offset) settle(section.querySelector('.caption'), { y: offset });
  }

  function updateValues(left, right) {
    const changed = [];
    comparisonData(left, right).forEach(([, a, b], index) => {
      const row = rows.rows[index];
      row.classList.toggle('equal', a === b);
      row.querySelectorAll('td span').forEach((value, side) => {
        const next = side ? b : a;
        if (value.textContent === next) return;
        value.textContent = next;
        changed.push(value);
      });
    });
    if (filter.checked) filterRows();
    if (!reduced.matches && section.getBoundingClientRect().top < innerHeight) {
      settle(changed, { y: 9, opacity: 0.25 }, { stagger: { amount: 0.14 } });
    }
  }

  function updateControls() {
    fields.forEach((field, i) => {
      const choices = cars.filter((car) => car !== pair[1 - i]);
      field.replaceChildren(...choices.map((car) => modelOption(car)));
      field.value = pair[i].id;
      refresh[i]();
    });
    const differences = rows.querySelectorAll('tr:not(.equal)').length;
    count.textContent = format(messages.comparison.count, {
      different: differences,
      total: rows.rows.length,
    });
  }

  function compare(left, right, announce = true) {
    const previous = pair;
    pair = [left, right];
    updateValues(left, right);
    updateControls();
    pair.forEach((car, i) => {
      if (car === previous[i]) return;
      const link = photos[i];
      link.href = menu.querySelector('[data-model="' + car.id + '"]').href;
      link.setAttribute('aria-label', format(messages.hero.modelLink, car));
      fields[i].closest('th').setAttribute('aria-label', car.name);
      const image = link.querySelector('img');
      image.src = asset('assets/' + car.id + '.webp');
      if (!reduced.matches && link.getBoundingClientRect().top < innerHeight) {
        settle(image, { opacity: 0.35, scale: 1.07 }, { scale: 1, duration: 0.65 });
      }
    });
    status.textContent = announce
      ? format(messages.comparison.status, {
          left: left.name,
          right: right.name,
          count: count.textContent,
        })
      : '';
  }

  updateControls();
  if (filter.checked) filterRows();
  filter.addEventListener('change', filterRows);
  for (const field of fields) {
    field.addEventListener('change', () => compare(...fields.map(selection)));
  }
  swap.onclick = () => {
    if (!reduced.matches)
      gsap.to(swap.querySelector('svg'), {
        rotation: '+=180',
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true,
      });
    compare(pair[1], pair[0]);
  };

  return (car) => {
    if (car !== pair[0]) compare(car, car === pair[1] ? pair[0] : pair[1], false);
  };
}
