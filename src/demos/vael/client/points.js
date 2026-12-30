import { format, messages } from '../messages.mjs';

const front = {
  aero: [
    [34, 55],
    [53, 45],
    [66, 69],
    [79, 54],
  ],
  terra: [
    [35, 55],
    [54, 45],
    [67, 70],
    [77, 55],
  ],
  nube: [
    [36, 56],
    [53, 45],
    [66, 69],
    [76, 55],
  ],
  senda: [
    [34, 55],
    [53, 45],
    [66, 69],
    [79, 54],
  ],
};
const wheel = { aero: [26.5, 52], terra: [26, 52], nube: [26.8, 52], senda: [26.4, 51] };
const dial = { aero: 71.5, terra: 74, nube: 71.5, senda: 70 };
const rear = {
  aero: [
    [35, 64],
    [76, 46],
    [63, 53],
  ],
  terra: [
    [35, 64],
    [75, 43],
    [62, 50],
  ],
  nube: [
    [35, 64],
    [74, 43],
    [61, 51],
  ],
  senda: [
    [35, 64],
    [76, 46],
    [63, 53],
  ],
};
export function points(car, mode) {
  const { features, hotspots } = messages;
  const passengers = car.seats === 4 ? features.twoSeats : features.threeSeats;
  function point(id, position, copy, target) {
    return { id, position, title: format(hotspots[id], car), copy, target };
  }
  switch (mode) {
    case 'outside':
      return [
        point(
          'motor',
          front[car.id][0],
          format(features.motor, {
            power: car.power,
            layout: car.id === 'nube' ? features.frontMotor : features.dualMotor,
          }),
        ),
        point('interior', front[car.id][1], car.cabinCopy, 'dash'),
        point('battery', front[car.id][2], format(features.battery, car)),
        point('trunk', front[car.id][3], null, 'cargo'),
      ];
    case 'rear':
      return [
        point(
          'body',
          rear[car.id][0],
          format(features.body, {
            name: car.name,
            color: car.color,
            length: car.length.toFixed(2).replace('.', ','),
          }),
        ),
        point('tailgate', rear[car.id][1], null, 'cargo'),
        point('rearLights', rear[car.id][2], features.rearLights),
      ];
    case 'dash':
      return [
        point('steeringWheel', wheel[car.id], features.steeringWheel),
        point('screen', [51, 44], features.screen),
        point('console', [50.5, dial[car.id]], features.console),
        point('trim', [73, car.id === 'senda' ? 47 : 49], car.cabinCopy, 'seats'),
      ];
    case 'seats':
      return [
        point(
          'rearSeats',
          [33, 53],
          format(features.rearSeats, { passengers, name: car.name, seats: car.seats }),
        ),
        point('foldingSeats', [63, 55], car.cargoCopy, 'cargo'),
      ];
    case 'cargo':
      return [
        point(
          'cargoSpace',
          [59, 69],
          format(features.trunk, {
            cargo: car.cargo,
            description: car.cargoCopy.split('. ')[0] + '.',
          }),
        ),
        point('secondRow', [42, 46], format(features.secondRow, { passengers }), 'seats'),
      ];
    default:
      throw new Error('Unknown photo view ' + mode);
  }
}
