export const pages = {
  home: { path: '/demo/kairo/', title: 'Rastro 01' },
  shop: { path: '/demo/kairo/configurador/', title: 'Diseñá tu par' },
  pace: { path: '/demo/kairo/ritmo/', title: 'Tu ritmo' },
};
export const colors = [
  { name: 'Sol', hex: '#ffce00', src: '/demos/kairo/sol.webp' },
  { name: 'Niebla', hex: '#f4f4f2', src: '/demos/kairo/niebla.webp' },
  { name: 'Cobalto', hex: '#164cf8', src: '/demos/kairo/cobalto.webp' },
];
export const sizes = Array.from({ length: 11 }, (_, i) => i + 35);
export const pairPrice = 7890;
export const money = (value: number) => '$ ' + value.toLocaleString('es-UY');
