// The floor plan: the house itself, drawn as rooms. A room's tile spans
// columns in proportion to what that room cost this month, so the plan's
// shape IS the budget — the Living Room is wide because the rent is big,
// the Vault is solid because savings are paid in full.
//
// Spans come from share bands, not a straight multiplication: a room takes
// 2 columns up to a tenth of the month, 3 up to a fifth, 4 up to a third,
// 5 beyond that, and the Living Room earns a double-height tile because it
// is more than a quarter of the house. Every tile also says what share of
// the month it is, so the plan reads as a budget even without the numbers.

import { CATEGORIES, INCOME, SAVINGS_GOAL } from './data.js';
import { budgetFor, savingsGoal, spentFor } from './state.js';
import { money, moneyShort, pct, sharePct } from './format.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Share band -> tile width on the 12-column plan. The bands are sized so
// 2 columns up to a tenth of the month, 3 up to a fifth, 4 beyond that,
// and the Garden closes the second row at 4 — 12 columns a row, no third row.
function spanFor(share) {
  if (share >= 0.25) return 4;
  if (share >= 0.15) return 3;
  return 2;
}

function roomTile(monthId, cat, total) {
  const spent = spentFor(monthId, cat.slug);
  const budget = budgetFor(cat.slug);
  const share = total > 0 ? spent / total : 0;
  const cols = spanFor(share);
  const left = budget - spent;
  const over = left < 0;
  const used = Math.min(100, pct(spent, budget));
  const compact = cols <= 2;
  const shown = compact ? moneyShort(spent) : money(spent);
  return `<a class="room${over ? ' over' : ''}${compact ? ' compact' : ''}" href="#/room/${cat.slug}"
    style="--room:${cat.color};grid-column:span ${cols};grid-row:span 1">
  <span class="room-name">${escape(cat.room)}</span>
  <span class="room-cat">${escape(cat.name)}</span>
  <span class="room-spent">${shown}</span>
  <span class="room-budget">of ${money(budget)} budget · ${sharePct(spent, total)}% of the house</span>
  <span class="room-bar"><span style="width:${used}%"></span></span>
  <span class="room-left">${over ? `Over by ${money(-left)}` : `${money(left)} left`}</span>
</a>`;
}

export function floorPlan(monthId) {
  const total = CATEGORIES.reduce((sum, c) => sum + spentFor(monthId, c.slug), 0);
  const rooms = [...CATEGORIES]
    .sort((a, b) => spentFor(monthId, b.slug) - spentFor(monthId, a.slug))
    .map((c) => roomTile(monthId, c, total))
    .join('');
  // The garden: the money the month did not spend. It closes the plan's
  // second row at 4 columns and says what is left, so the house always
  // adds up — plus one line on the year's savings goal, which is the point
  // of the whole house.
  const left = INCOME - total;
  const goal = savingsGoal();
  const garden = `<div class="room garden" style="grid-column:span 4;grid-row:span 1">
  <span class="room-name">The Garden</span>
  <span class="room-cat">Money not spent yet</span>
  <span class="room-spent">${money(left)}</span>
  <span class="room-left">Left over this month — give it a room before the month ends</span>
  <span class="room-goal-note">Vault: ${money(goal.saved)} of the ${money(SAVINGS_GOAL.target)} year goal</span>
</div>`;
  return `<div class="house">
  <div class="roof" aria-hidden="true"></div>
  <p class="house-caption">Every room is a budget line. The wider the room, the more it costs this month — tap a room to open it.</p>
  <div class="plan">${rooms}${garden}</div>
</div>`;
}
