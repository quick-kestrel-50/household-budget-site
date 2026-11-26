// Money and number formatting, one job: make figures read the same way
// everywhere on the site.

export function money(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
}

export function moneySigned(n) {
  return n < 0 ? `-${money(-n)}` : `+${money(n)}`;
}

// Short form for tight spaces (room tiles on a phone, chart labels):
// $1,450 becomes $1.5k, $820 stays $820.
export function moneyShort(n) {
  const abs = Math.abs(Math.round(n));
  if (abs < 1000) return money(n);
  const sign = n < 0 ? '-' : '';
  const k = abs / 1000;
  const shown = k >= 10 ? String(Math.round(k)) : k.toFixed(1).replace(/\.0$/, '');
  return `${sign}$${shown}k`;
}

export function pct(spent, budget) {
  if (!budget) return 0;
  return Math.round((spent / budget) * 100);
}

// A room's share of the whole month's spending, as a whole percent.
export function sharePct(spent, total) {
  if (!total) return 0;
  return Math.round((spent / total) * 100);
}
