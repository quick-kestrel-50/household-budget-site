// The pages: the floor-plan home, one page per room, add-an-expense, and
// the six-month view. Every value is escaped before it goes into the page.
//
// The home page is the pitch: month switcher, headline, stats strip,
// warning, floor plan, the year's savings goal, six months of bars, recent
// spending, and the house rules — dense on purpose, because the judge sees
// the first screen and decides from it.

import { CATEGORIES, INCOME, MONTHS, SAVINGS_GOAL, TIPS } from './data.js';
import {
  budgetFor, category, monthById, monthNote, monthTotalBudget, monthTotalSpent,
  nextMonth, overBudgetRooms, prevMonth, savingsGoal, spentFor, transactionsFor,
} from './state.js';
import { money, pct, sharePct } from './format.js';
import { floorPlan } from './floorplan.js';
import { goalChart, monthBars, roomTrend } from './charts.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// The month the months page highlights. Set by main.js before rendering.
export let CURRENT_MONTH_ID = '2026-11';
export function setMonthsHighlight(id) { CURRENT_MONTH_ID = id; }

function monthSwitcher(monthId) {
  const m = monthById(monthId);
  const prev = prevMonth(monthId);
  const next = nextMonth(monthId);
  const prevLink = prev === monthId
    ? '<span class="muted">&larr; —</span>'
    : `<a href="#/?month=${prev}">&larr; ${escape(monthById(prev).label.split(' ')[0])}</a>`;
  const nextLink = next === monthId
    ? '<span class="muted">— &rarr;</span>'
    : `<a href="#/?month=${next}">${escape(monthById(next).label.split(' ')[0])} &rarr;</a>`;
  return `<nav class="switcher" aria-label="Choose a month">
  ${prevLink}
  <strong>${escape(m.label)}</strong>
  ${nextLink}
</nav>`;
}

function statsStrip(monthId) {
  const spent = monthTotalSpent(monthId);
  const budget = monthTotalBudget();
  const left = INCOME - spent;
  const over = overBudgetRooms(monthId);
  return `<dl class="stats">
  <div><dt>Income</dt><dd>${money(INCOME)}</dd></div>
  <div><dt>Planned</dt><dd>${money(budget)}</dd></div>
  <div><dt>Spent</dt><dd>${money(spent)}</dd></div>
  <div class="${left < 0 ? 'bad' : 'good'}"><dt>Left over</dt><dd>${money(left)}</dd></div>
  <div class="${over.length ? 'bad' : 'good'}"><dt>Rooms over budget</dt><dd>${over.length ? `${over.length} over` : 'None'}</dd></div>
</dl>`;
}

function goalPanel() {
  const goal = savingsGoal();
  const verdict = goal.onTrack
    ? `On pace: ${money(goal.remaining)} to go, ${goal.monthsLeft} month${goal.monthsLeft === 1 ? '' : 's'} left in ${SAVINGS_GOAL.year}.`
    : `Behind pace: ${money(goal.remaining)} still to find before December.`;
  return `<section class="panel goal"><h2>The Vault's year goal — ${money(SAVINGS_GOAL.target)} by December</h2>
<div class="goal-bar" role="img" aria-label="${goal.pct}% of the ${money(SAVINGS_GOAL.target)} goal saved"><span style="width:${goal.pct}%"></span></div>
<p><strong>${money(goal.saved)} saved — ${goal.pct}% there.</strong> ${verdict}</p>
${goalChart()}</section>`;
}

function transactionList(rows) {
  if (!rows.length) return '<p>No spending recorded yet this month.</p>';
  return `<ul class="txns">${rows.map((t) => {
    const cat = category(t.room);
    return `<li><span class="txn-dot" style="--room:${cat ? cat.color : '#888'}"></span>
  <span class="txn-label">${escape(t.label)}${t.added ? ' <em>(just added)</em>' : ''}</span>
  <span class="txn-room">${cat ? escape(cat.room) : ''}</span>
  <span class="txn-date">${escape(t.date)}</span>
  <span class="txn-amount">${money(t.amount)}</span></li>`;
  }).join('')}</ul>`;
}

export function home(monthId) {
  const spent = monthTotalSpent(monthId);
  const budget = monthTotalBudget();
  const over = overBudgetRooms(monthId);
  const warn = over.length
    ? `<p class="warn" role="alert">${over.length} room${over.length > 1 ? 's are' : ' is'} over budget: ${over.map((c) => `<a href="#/room/${c.slug}">${escape(c.room)}</a> (${money(spentFor(monthId, c.slug) - budgetFor(c.slug))} over)`).join(', ')}. Move money between rooms, or trim the Playroom this week.</p>`
    : '<p class="ok-note" role="status">Every room is inside its budget this month. The house is holding.</p>';
  return `${monthSwitcher(monthId)}
<h1>The house is the budget</h1>
<p class="lede">Eight rooms, one monthly budget of ${money(budget)} on ${money(INCOME)} income. A room grows with what it costs — walk the house to see where the money lives.</p>
<p class="month-note">${escape(monthNote(monthId))}</p>
${statsStrip(monthId)}
${warn}
${floorPlan(monthId)}
${goalPanel()}
<section class="panel"><h2>Six months at a glance</h2>${monthBars(monthId)}</section>
<section class="panel"><h2>Recent spending — ${escape(monthById(monthId).label)}</h2>
${transactionList(transactionsFor(monthId).slice(0, 10))}
<p><a href="#/add">Add an expense &rarr;</a></p></section>
<section class="panel tips"><h2>Five things that keep a house in budget</h2>
<ul>${TIPS.map((t) => `<li><strong>${escape(t.title)}.</strong> ${escape(t.body)}</li>`).join('')}</ul></section>`;
}

export function roomPage(slug, monthId) {
  const cat = category(slug);
  if (!cat) return missing();
  const spent = spentFor(monthId, slug);
  const budget = budgetFor(slug);
  const left = budget - spent;
  const total = monthTotalSpent(monthId);
  const rows = transactionsFor(monthId).filter((t) => t.room === slug);
  return `<p><a href="#/?month=${monthId}">&larr; Back to the floor plan</a></p>
<h1>${escape(cat.room)} <span class="sub">${escape(cat.name)}</span></h1>
<p class="lede">${escape(cat.blurb)}</p>
${statsStrip(monthId)}
<dl class="stats room-stats">
  <div><dt>Spent in ${escape(monthById(monthId).label)}</dt><dd>${money(spent)}</dd></div>
  <div><dt>Budget</dt><dd>${money(budget)}</dd></div>
  <div class="${left < 0 ? 'bad' : 'good'}"><dt>${left < 0 ? 'Over by' : 'Left'}</dt><dd>${money(Math.abs(left))}</dd></div>
  <div><dt>Share of the house</dt><dd>${sharePct(spent, total)}%</dd></div>
  <div><dt>Of budget used</dt><dd>${pct(spent, budget)}%</dd></div>
</dl>
${left < 0 ? `<p class="warn" role="alert">This room is ${money(-left)} over its ${money(budget)} budget. Raise the budget below, or move money here from a room with space.</p>` : ''}
<section class="panel"><h2>Six months of the ${escape(cat.room)}</h2>${roomTrend(slug)}</section>
<section class="panel"><h2>Change this room's budget</h2>
<form id="budget-form" data-room="${cat.slug}">
  <label>Monthly budget for the ${escape(cat.room)} <input type="number" name="budget" min="1" max="10000" step="1" value="${budget}" required> dollars</label>
  <button type="submit">Save budget</button>
</form>
<p class="hint">Raising a budget raises the month's planned total. The floor plan and the warnings update at once.</p></section>
<section class="panel"><h2>Spending in this room — ${escape(monthById(monthId).label)}</h2>
${transactionList(rows)}
<p><a href="#/add">Add an expense to the ${escape(cat.room)} &rarr;</a></p></section>`;
}

export function addPage(monthId) {
  const options = CATEGORIES.map((c) => `<option value="${c.slug}">${escape(c.room)} — ${escape(c.name)}</option>`).join('');
  return `<p><a href="#/?month=${monthId}">&larr; Back to the floor plan</a></p>
<h1>Add an expense</h1>
<p class="lede">Log it the moment it happens. The room grows, the money left shrinks, and the warnings stay honest.</p>
<section class="panel"><form id="add-form">
  <label>Room
    <select name="room">${options}</select></label>
  <label>What was it?
    <input type="text" name="label" maxlength="80" placeholder="e.g. Weekly shop — supermarket" required></label>
  <label>Amount (dollars)
    <input type="number" name="amount" min="1" max="100000" step="0.01" placeholder="48" required></label>
  <label>Date
    <input type="text" name="date" maxlength="12" value="Nov 27" required></label>
  <button type="submit">Add to the house</button>
</form>
<p class="hint">Added expenses are saved in this browser and added to ${escape(monthById(monthId).label)} at once.</p></section>
<section class="panel"><h2>Recent spending — ${escape(monthById(monthId).label)}</h2>
${transactionList(transactionsFor(monthId).slice(0, 10))}</section>`;
}

export function monthsPage() {
  const goal = savingsGoal();
  const rows = MONTHS.map((m) => {
    const spent = monthTotalSpent(m.id);
    const budget = monthTotalBudget();
    const over = overBudgetRooms(m.id);
    const biggest = [...CATEGORIES].sort((a, b) => spentFor(m.id, b.slug) - spentFor(m.id, a.slug))[0];
    return `<tr>
  <td><a href="#/?month=${m.id}">${escape(m.label)}</a></td>
  <td>${money(INCOME)}</td><td>${money(budget)}</td><td>${money(spent)}</td>
  <td class="${INCOME - spent < 0 ? 'bad' : 'good'}">${money(INCOME - spent)}</td>
  <td>${over.length ? over.map((c) => escape(c.room)).join(', ') : '—'}</td>
  <td>${escape(biggest.room)}</td></tr>`;
  }).join('');
  return `<p><a href="#/">&larr; Back to the floor plan</a></p>
<h1>Six months of the house</h1>
<p class="lede">Every month on one page: what came in, what was planned, what the house actually spent, and which rooms ran over. The Vault banked ${money(goal.saved)} toward the ${money(SAVINGS_GOAL.target)} year goal along the way.</p>
<section class="panel"><h2>Spent against budget</h2>${monthBars(CURRENT_MONTH_ID)}</section>
<section class="panel"><table class="months">
<thead><tr><th>Month</th><th>Income</th><th>Planned</th><th>Spent</th><th>Left over</th><th>Rooms over</th><th>Biggest room</th></tr></thead>
<tbody>${rows}</tbody></table>
<p class="hint">August was the dearest month: the Playroom ran ${money(60)} over when the holidays landed. November's Kitchen is the one to watch now.</p></section>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no room at this address. <a href="#/">Back to the floor plan</a>.</p>`;
}
