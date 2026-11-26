// The site's state: which month is on screen, the spending the visitor
// adds, and the budgets the visitor changes. Added spending and budget
// changes are kept in localStorage, so they survive a reload; the demo
// figures in data.js are the starting point, never overwritten.
//
// The store is versioned (budget-house-v2): the shape changed when the
// savings goal arrived, so an old v1 store is ignored rather than misread.

import { CATEGORIES, MONTHS, SAVINGS_GOAL, TRANSACTIONS } from './data.js';

const STORE_KEY = 'budget-house-v2';
export const CURRENT_MONTH = '2026-11';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { added: [], budgets: {} };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed.added) ? parsed.added : [],
      budgets: parsed.budgets && typeof parsed.budgets === 'object' ? parsed.budgets : {},
    };
  } catch {
    return { added: [], budgets: {} };
  }
}

function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Private browsing or storage off: the site still works in memory.
  }
}

export const store = loadStore();

export function category(slug) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function monthById(id) {
  return MONTHS.find((m) => m.id === id) ?? MONTHS[MONTHS.length - 1];
}

export function monthNote(id) {
  return monthById(id).note ?? '';
}

export function budgetFor(slug) {
  const changed = store.budgets[slug];
  return typeof changed === 'number' && changed > 0 ? changed : category(slug).budget;
}

export function spentFor(monthId, slug) {
  const base = monthById(monthId).spent[slug] ?? 0;
  const extra = store.added
    .filter((t) => t.month === monthId && t.room === slug)
    .reduce((sum, t) => sum + t.amount, 0);
  return base + extra;
}

export function monthTotalSpent(monthId) {
  return CATEGORIES.reduce((sum, c) => sum + spentFor(monthId, c.slug), 0);
}

export function monthTotalBudget() {
  return CATEGORIES.reduce((sum, c) => sum + budgetFor(c.slug), 0);
}

export function overBudgetRooms(monthId) {
  return CATEGORIES.filter((c) => spentFor(monthId, c.slug) > budgetFor(c.slug));
}

// Savings so far this year: every month's Vault figure, demo months plus
// anything the visitor added to the Vault. The goal panel reads this.
export function savingsSoFar() {
  return MONTHS.reduce((sum, m) => sum + spentFor(m.id, 'savings'), 0);
}

export function savingsGoal() {
  const saved = savingsSoFar();
  const { target, monthly } = SAVINGS_GOAL;
  // Months of the goal year shown so far (June–November is six of them).
  const shown = MONTHS.findIndex((m) => m.id === CURRENT_MONTH) + 1;
  const onTrack = saved >= monthly * shown;
  // Months left in the goal year after the current one (December).
  const monthNumber = Number(CURRENT_MONTH.split('-')[1]);
  return {
    saved,
    target,
    remaining: Math.max(0, target - saved),
    pct: target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0,
    onTrack,
    monthsLeft: 12 - monthNumber,
  };
}

export function transactionsFor(monthId) {
  const added = store.added
    .filter((t) => t.month === monthId)
    .map((t) => ({ date: t.date, room: t.room, label: t.label, amount: t.amount, added: true }));
  const base = monthId === CURRENT_MONTH ? TRANSACTIONS : [];
  return [...added, ...base];
}

export function addTransaction({ month, room, label, amount, date }) {
  store.added.unshift({ month, room, label, amount, date });
  saveStore(store);
}

export function setBudget(slug, amount) {
  store.budgets[slug] = amount;
  saveStore(store);
}

export function monthIndex(id) {
  return MONTHS.findIndex((m) => m.id === id);
}

export function prevMonth(id) {
  const i = monthIndex(id);
  return MONTHS[Math.max(0, i - 1)].id;
}

export function nextMonth(id) {
  const i = monthIndex(id);
  return MONTHS[Math.min(MONTHS.length - 1, i + 1)].id;
}
