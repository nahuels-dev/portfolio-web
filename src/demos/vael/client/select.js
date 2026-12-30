import { connect } from '../../../components/demos/select';
import { asset } from '../paths.mjs';

const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';

export function modelOption(car, value = car.id) {
  const option = new Option(car.name, value);
  option.dataset.image = 'assets/' + car.id + '.webp';
  option.dataset.detail = car.kind;
  return option;
}

function optionContent(option) {
  const text = document.createElement('span');
  text.textContent = option.label;
  const { image, detail } = option.dataset;
  if (!image) return [text];
  const thumb = new Image();
  thumb.alt = '';
  thumb.loading = 'lazy';
  thumb.src = asset(image);
  const description = document.createElement('small');
  description.textContent = detail;
  text.append(description);
  return [thumb, text];
}

export function enhanceSelect(select) {
  const label = select.labels[0];
  const trigger = document.createElement('button');
  const list = document.createElement('div');
  const { id } = select;
  label.id = id + '-label';
  trigger.id = id + '-trigger';
  label.htmlFor = trigger.id;
  trigger.type = 'button';
  trigger.className = 'select-trigger';
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-labelledby', label.id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML =
    (select.dataset.icon ? icon(select.dataset.icon) : '') +
    '<span class="select-value"></span>' +
    icon('chev');
  list.id = id + '-options';
  list.className = 'select-options';
  list.dataset.lenisPrevent = '';
  list.popover = 'manual';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-labelledby', label.id);
  trigger.setAttribute('aria-controls', list.id);
  trigger.setAttribute('aria-haspopup', 'listbox');
  select.hidden = true;
  select.after(trigger, list);

  const update = connect(select.parentElement, optionContent, 248);
  return function refresh() {
    list.replaceChildren(
      ...Array.from(select.options, (option, index) => {
        const item = document.createElement('div');
        item.id = id + '-option-' + index;
        item.setAttribute('role', 'option');
        item.append(...optionContent(option));
        item.insertAdjacentHTML('beforeend', icon('check'));
        return item;
      }),
    );
    update();
  };
}
