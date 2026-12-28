export interface DistanceSortable {
  distance?: number | null;
}

export function distanceValue(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 999;
}

export function sortByDistance<T extends DistanceSortable>(items: T[]): T[] {
  return [...items].sort((a, b) => distanceValue(a.distance) - distanceValue(b.distance));
}
