const MIDDLE_ELLIPSIS = '...';

export function fitMiddleEllipsisText(
  text: string,
  maxWidth: number,
  measureWidth: (sample: string) => number,
): string {
  const value = text.trim();
  if (!value || maxWidth <= 0) return value;
  if (measureWidth(value) <= maxWidth) return value;

  if (measureWidth(MIDDLE_ELLIPSIS) >= maxWidth) return MIDDLE_ELLIPSIS;

  const maxPairChars = Math.floor((value.length - MIDDLE_ELLIPSIS.length) / 2);
  let low = 0;
  let high = maxPairChars;
  let best = MIDDLE_ELLIPSIS;

  while (low <= high) {
    const pair = (low + high) >> 1;
    const candidate =
      pair === 0
        ? MIDDLE_ELLIPSIS
        : `${value.slice(0, pair)}${MIDDLE_ELLIPSIS}${value.slice(value.length - pair)}`;
    if (measureWidth(candidate) <= maxWidth) {
      best = candidate;
      low = pair + 1;
    } else {
      high = pair - 1;
    }
  }

  return best;
}