// Charts, drawn with plain divs — no library, no network. One job: turn
// the month figures into bars a household can read at a glance.
//
// Both charts share one bar builder: a column with a bar, an optional
// dashed budget line, a month label, the spent figure, and the money left
// over underneath, so a bar is a sentence, not just a height.

import { INCOME, MONTHS, SAVINGS_GOAL } from './data.js';
import { budgetFor, monthTotalBudget, monthTotalSpent, savingsGoal, spentFor } from './state.js';
import { money } from './format.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function barColumn({ label, value, max, lineValue, over, href, now, extra }) {
  const height = Math.max(4, Math.round((value / max) * 100));
  const line = lineValue == null ? null : Math.round((lineValue / max) * 100);
  const wrap = href
    ? `<a class="bar-col${now ? ' now' : ''}" href="${href}" title="${escape(label)}: spent ${money(value)}">`
    : `<div class="trend-col" title="${escape(label)}: ${money(value)}">`;
  const close = href ? '</a>' : '</div>';
  return `${wrap}
  <span class="${href ? 'bar-wrap' : 'trend-wrap'}"><span class="${href ? 'bar' : 'trend-bar'}${over ? ' over' : ''}" style="height:${height}%"></span>${line == null ? '' : `<span class="bar-line" style="bottom:${line}%"></span>`}</span>
  <span class="bar-label">${escape(label)}</span>
  <span class="bar-value">${money(value)}</span>
  ${extra ? `<span class="bar-leftover">${extra}</span>` : ''}
${close}`;
}

export function monthBars(currentId) {
  const max = Math.max(...MONTHS.map((m) => monthTotalSpent(m.id)), monthTotalBudget());
  const bars = MONTHS.map((m) => {
    const spent = monthTotalSpent(m.id);
    const budget = monthTotalBudget();
    return barColumn({
      label: m.label.split(' ')[0],
      value: spent,
      max,
      lineValue: budget,
      over: spent > budget,
      href: `#/?month=${m.id}`,
      now: m.id === currentId,
      extra: `left ${money(INCOME - spent)}`,
    });
  }).join('');
  return `<div class="bars">${bars}</div>
<p class="chart-note">Bars are what the house spent; the line is the ${money(monthTotalBudget())} monthly budget. Tap a bar to open that month.</p>`;
}

export function roomTrend(slug) {
  const max = Math.max(...MONTHS.map((m) => spentFor(m.id, slug)), budgetFor(slug));
  const bars = MONTHS.map((m) => barColumn({
    label: m.label.split(' ')[0],
    value: spentFor(m.id, slug),
    max,
    lineValue: budgetFor(slug),
    over: spentFor(m.id, slug) > budgetFor(slug),
    href: null,
    now: false,
    extra: null,
  })).join('');
  return `<div class="bars slim">${bars}</div>
<p class="chart-note">Six months of this room. The dashed line is its ${money(budgetFor(slug))} budget.</p>`;
}

// The year's savings story: what the Vault actually banked each month
// against the $700-a-month pace the $8,400 goal needs.
export function goalChart() {
  const goal = savingsGoal();
  const pace = SAVINGS_GOAL.monthly;
  const max = Math.max(...MONTHS.map((m) => spentFor(m.id, 'savings')), pace);
  const bars = MONTHS.map((m) => barColumn({
    label: m.label.split(' ')[0],
    value: spentFor(m.id, 'savings'),
    max,
    lineValue: pace,
    over: false,
    href: '#/room/savings',
    now: false,
    extra: null,
  })).join('');
  return `<div class="bars slim">${bars}</div>
<p class="chart-note">The Vault banked ${money(goal.saved)} of the ${money(goal.target)} year goal — ${goal.pct}% there, ${money(goal.remaining)} to go. The dashed line is the ${money(pace)}-a-month pace.</p>`;
}
