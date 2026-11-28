/** Return a month index for an ISO year-month. */
export function monthIndex(value) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw new TypeError('Expected YYYY-MM');
  const [year, month] = value.split('-').map(Number);
  return year * 12 + month - 1;
}

/** Convert career dates to percentages on the shared calendar axis. */
export function spanPosition(start, end, now = new Date()) {
  const origin = monthIndex('2016-07');
  const current = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const boundary = Math.max(current, monthIndex('2024-02')) + 1;
  const from = monthIndex(start);
  const to = end === 'present' ? boundary : monthIndex(end);
  if (to <= from || from < origin || to > boundary) throw new RangeError('Span falls outside career range');
  return { left: (from - origin) / (boundary - origin) * 100, width: (to - from) / (boundary - origin) * 100 };
}
