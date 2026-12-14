const MONTHS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

/**
 * Formats a Peru local ISO datetime string without timezone (e.g. "2026-12-28T20:21:06.704233")
 * without applying local timezone offsets.
 */
export function formatEventDate(eventDate?: string | null): string {
  if (!eventDate) {
    return '';
  }

  const match = eventDate.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/,
  );
  if (!match) {
    return eventDate;
  }

  const [, year, monthStr, day, hour, minute] = match;
  const monthIndex = parseInt(monthStr, 10) - 1;
  const monthLabel = MONTHS_ES[monthIndex] ?? monthStr;

  if (hour && minute) {
    return `${day} ${monthLabel} ${year} · ${hour}:${minute}`;
  }

  return `${day} ${monthLabel} ${year}`;
}

export function formatCategory(category?: string | null): string {
  switch (category) {
    case 'CONCERT':
      return 'Conciertos';
    case 'SPORTS':
      return 'Deportes';
    case 'THEATER':
      return 'Teatro';
    default:
      return category ?? '';
  }
}
