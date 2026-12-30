import { format, messages } from './messages.mjs';

const { specs: labels } = messages;

export function specRows(car, full) {
  const rows = [
    [labels.range, format(labels.upTo, car)],
    [labels.capacity, format(labels.seats, car)],
    [labels.screen, car.screen + '″'],
    [labels.power, car.power + ' kW'],
    [labels.trunk, format(labels.liters, car)],
  ];
  if (full) {
    rows.push(
      [labels.battery, car.kwh + ' kWh'],
      [labels.drive, car.id === 'nube' ? labels.front : labels.all],
    );
    for (const size of ['length', 'width', 'height'])
      rows.push([labels[size], car[size].toFixed(2).replace('.', ',') + ' m']);
  }
  return rows;
}
export function comparisonData(left, right) {
  const values = (car) => [
    [labels.price, 'USD ' + car.price],
    [labels.body, car.kind],
    ...specRows(car, true),
  ];
  const other = values(right);
  return values(left).map(([label, a], index) => [label, a, other[index][1]]);
}
