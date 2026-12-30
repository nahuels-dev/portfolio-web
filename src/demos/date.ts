// HTML date inputs use calendar dates in local time.
export function localDate(offset = 0) {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset))
    .toISOString()
    .slice(0, 10);
}

export function displayDate(value: string) {
  return new Date(value + 'T12:00:00').toLocaleDateString('es-UY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
