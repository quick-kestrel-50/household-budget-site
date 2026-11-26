// The router: hash routes, one page each, all reached by links.
//
//   #/                  the floor plan (the month is ?month=, default November)
//   #/room/<slug>       one room, its budget and its spending
//   #/add               add an expense
//   #/months            six months on one page
//
// Routes are a small table, matched top to bottom, so adding a page means
// adding one row. window.__shotReady is false while a page renders and true
// once it is on screen, so a screenshot script knows when to capture.

import { CURRENT_MONTH, addTransaction, monthById, setBudget } from './state.js';
import { addPage, home, missing, monthsPage, roomPage, setMonthsHighlight } from './views.js';

const app = document.getElementById('app');

function parseHash(hash) {
  const [path, query = ''] = (hash || '#/').split('?');
  return { path, params: new URLSearchParams(query) };
}

function monthFromParams(params) {
  const month = params.get('month');
  return monthById(month ?? CURRENT_MONTH).id;
}

const ROUTES = [
  {
    test: (path) => /^#\/room\/([^/?]+)/.exec(path),
    title: 'A room of the house | The Budget House',
    render: (match, monthId) => roomPage(decodeURIComponent(match[1]), monthId),
  },
  {
    test: (path) => (path === '#/add' ? [] : null),
    title: 'Add an expense | The Budget House',
    render: (_match, monthId) => addPage(monthId),
  },
  {
    test: (path) => (path === '#/months' ? [] : null),
    title: 'Six months | The Budget House',
    render: () => monthsPage(),
  },
  {
    test: (path) => (path === '#/' || path === '#' ? [] : null),
    title: 'The Budget House — the house is the budget',
    render: (_match, monthId) => home(monthId),
  },
];

function render() {
  window.__shotReady = false;
  const { path, params } = parseHash(location.hash);
  const monthId = monthFromParams(params);
  setMonthsHighlight(monthId);
  const route = ROUTES.map((r) => ({ route: r, match: r.test(path) })).find((x) => x.match);
  let html;
  let title = 'The Budget House';
  if (route) {
    html = route.route.render(route.match, monthId);
    title = route.route.title;
  } else {
    html = missing();
    title = 'Not found | The Budget House';
  }
  document.title = title;
  app.innerHTML = html;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (form.id === 'add-form') {
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')) * 100) / 100;
    const label = String(data.get('label') ?? '').trim();
    const room = String(data.get('room') ?? '');
    const date = String(data.get('date') ?? '').trim() || 'Nov 27';
    if (!label || !room || !(amount > 0)) return;
    addTransaction({ month: CURRENT_MONTH, room, label, amount, date });
    location.hash = `#/?month=${CURRENT_MONTH}`;
  } else if (form.id === 'budget-form') {
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('budget')));
    const room = form.dataset.room ?? '';
    if (!room || !(amount > 0)) return;
    setBudget(room, amount);
    render();
  }
});

window.addEventListener('hashchange', render);
render();
