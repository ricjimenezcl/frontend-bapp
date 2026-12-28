import { distanceValue, sortByDistance } from './distance-sort';

describe('distance sorting offline', () => {
  it('trata cero como distancia válida', () => {
    expect(distanceValue(0)).toBe(0);
  });

  it('ordena cero primero y valores ausentes al final', () => {
    const ordered = sortByDistance([
      { distance: undefined },
      { distance: 2.5 },
      { distance: 0 },
      { distance: null },
    ]);
    expect(ordered.map(item => item.distance)).toEqual([0, 2.5, undefined, null]);
  });

  it('rechaza NaN e infinito como distancias desconocidas', () => {
    expect(distanceValue(NaN)).toBe(999);
    expect(distanceValue(Infinity)).toBe(999);
  });
});
