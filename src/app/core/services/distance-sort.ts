export interface DistanceSortable {
  distance?: number | null;
}

export function distanceValue(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : Infinity;
}

export function sortByDistance<T extends DistanceSortable>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const first = distanceValue(a.distance);
    const second = distanceValue(b.distance);
    return first === second ? 0 : first - second;
  });
}
