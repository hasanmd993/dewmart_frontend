/**
 * Repeats an array enough times so one half-track is always wider than a desktop viewport,
 * then doubles it so `scrollLeft` can wrap seamlessly at `scrollWidth / 2`.
 */
export function buildInfiniteTrack<T>(items: T[], minHalfCount = 12): T[] {
  if (items.length === 0) return [];
  const half: T[] = [];
  while (half.length < minHalfCount) {
    half.push(...items);
  }
  return [...half, ...half];
}
