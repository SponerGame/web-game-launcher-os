/**
 * @param {string} timezone profile timezone or 'local'
 * @returns {string | undefined}
 */
export function resolveTimeZone(timezone) {
  if (!timezone || timezone === 'local') return undefined;
  return timezone;
}

/**
 * @param {Date} date
 * @param {string} timezone
 */
export function formatClock(date, timezone) {
  const timeZone = resolveTimeZone(timezone);
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(date);

  const dayParts = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    weekday: 'short',
    timeZone,
  }).formatToParts(date);
  const day = dayParts.find((p) => p.type === 'day')?.value || '';
  const weekday = dayParts.find((p) => p.type === 'weekday')?.value || '';

  const tzParts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);
  const offset = tzParts.find((p) => p.type === 'timeZoneName')?.value || 'GMT';

  let label = 'local';
  if (timezone && timezone !== 'local') {
    const city = timezone.split('/').pop()?.replaceAll('_', ' ') || timezone;
    label = city;
  } else {
    label = offset;
  }

  return {
    time,
    date: `${day} ${weekday}`,
    offset,
    label,
  };
}
