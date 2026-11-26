// The demo household: a family of four, one monthly budget, six months of
// real-looking figures. Nothing here is a real family's accounts; the numbers
// are a realistic demo so every page has true figures to work with.
//
// A category is a room of the house. The Living Room is the rent, the Kitchen
// is the food, and so on: the house IS the budget, and a room's size on the
// floor plan grows with what that room costs each month. The Vault is the
// savings room, and it works toward a yearly goal the household set on
// New Year's Day: $8,400 by December, $700 a month, no exceptions.

export const INCOME = 5200;

// The year's savings goal, set in January. The Vault's $700 a month is the
// plan; the goal panel on the home page shows how the year is actually going.
export const SAVINGS_GOAL = { year: 2026, target: 8400, monthly: 700 };

export const CATEGORIES = [
  { slug: 'housing', room: 'Living Room', name: 'Rent & mortgage', color: '#b4552d', budget: 1450, blurb: 'The rent, paid on the 1st. The biggest room in the house, because it is the biggest bill.' },
  { slug: 'food', room: 'Kitchen', name: 'Groceries & food', color: '#c98a2b', budget: 750, blurb: 'The weekly shop, the market, the bakery. The room that most often runs over.' },
  { slug: 'utilities', room: 'Utility Room', name: 'Water, power & heat', color: '#4a7d8c', budget: 300, blurb: 'Electricity, water, heating and the internet. Boring bills, warm house.' },
  { slug: 'transport', room: 'Garage', name: 'Cars, fuel & fares', color: '#5b6b8c', budget: 450, blurb: 'Fuel, train passes, parking and the car itself.' },
  { slug: 'fun', room: 'Playroom', name: 'Eating out & fun', color: '#7a9a4d', budget: 350, blurb: 'Takeaways, cinema, streaming and games. The fun budget, guarded like a toy box.' },
  { slug: 'health', room: 'Bedroom', name: 'Health & rest', color: '#8c6d9e', budget: 200, blurb: 'Pharmacy, dentist and check-ups. Rest is a budget line too.' },
  { slug: 'kids', room: "Kids' Room", name: 'School & kids', color: '#d97b9b', budget: 300, blurb: 'School trips, shoes, clubs and everything they outgrow.' },
  { slug: 'savings', room: 'The Vault', name: 'Savings', color: '#3f7d5a', budget: 700, blurb: 'Paid to ourselves first, on the 1st, before the month can spend it. $700 a month toward the $8,400 year goal.' },
];

// One row per month. `spent` is what each room cost that month; `budget` is
// the same every month (the household keeps one fixed monthly budget).
// `note` is the one thing the household remembers about that month.
export const MONTHS = [
  { id: '2026-06', label: 'June 2026', note: 'A quiet month — the Garden kept $915.', spent: { housing: 1450, food: 705, utilities: 290, transport: 430, fun: 265, health: 150, kids: 295, savings: 700 } },
  { id: '2026-07', label: 'July 2026', note: 'Hot July: the Utility Room ran $15 over on cooling.', spent: { housing: 1450, food: 720, utilities: 315, transport: 395, fun: 300, health: 175, kids: 275, savings: 700 } },
  { id: '2026-08', label: 'August 2026', note: 'The dearest month: holidays pushed the Playroom $60 over.', spent: { housing: 1450, food: 790, utilities: 340, transport: 470, fun: 410, health: 190, kids: 240, savings: 700 } },
  { id: '2026-09', label: 'September 2026', note: 'Back to school — the Kids’ Room was the month’s second-biggest.', spent: { housing: 1450, food: 735, utilities: 280, transport: 410, fun: 290, health: 165, kids: 310, savings: 700 } },
  { id: '2026-10', label: 'October 2026', note: 'A check-up pushed the Bedroom $10 over; the Garden still kept $530.', spent: { housing: 1450, food: 760, utilities: 295, transport: 440, fun: 330, health: 210, kids: 285, savings: 700 } },
  { id: '2026-11', label: 'November 2026', note: 'The Kitchen is the room to watch: $820 against a $750 budget.', spent: { housing: 1450, food: 820, utilities: 310, transport: 420, fun: 380, health: 180, kids: 260, savings: 700 } },
];

// Recent spending in the current month (a sample, newest first).
// The room totals above are the month's full figures; this list is the
// day-to-day spending behind them.
export const TRANSACTIONS = [
  { date: 'Nov 27', room: 'food', label: 'Weekly shop — market & supermarket', amount: 88 },
  { date: 'Nov 27', room: 'fun', label: 'Board game night — pizza', amount: 33 },
  { date: 'Nov 26', room: 'food', label: 'Weekly shop — market & supermarket', amount: 96 },
  { date: 'Nov 25', room: 'transport', label: 'Fuel — station fill-up', amount: 48 },
  { date: 'Nov 24', room: 'fun', label: 'Cinema tickets × 4', amount: 52 },
  { date: 'Nov 23', room: 'food', label: 'Bakery & coffee', amount: 18 },
  { date: 'Nov 22', room: 'utilities', label: 'Electricity bill', amount: 142 },
  { date: 'Nov 21', room: 'kids', label: 'School trip payment', amount: 85 },
  { date: 'Nov 20', room: 'food', label: 'Weekly shop — supermarket', amount: 112 },
  { date: 'Nov 18', room: 'health', label: 'Pharmacy — prescriptions', amount: 34 },
  { date: 'Nov 17', room: 'transport', label: 'Train passes top-up', amount: 60 },
  { date: 'Nov 15', room: 'fun', label: 'Takeaway Friday', amount: 41 },
  { date: 'Nov 14', room: 'food', label: 'Butcher & greengrocer', amount: 57 },
  { date: 'Nov 12', room: 'kids', label: "Kids' shoes", amount: 64 },
  { date: 'Nov 10', room: 'utilities', label: 'Water bill', amount: 58 },
  { date: 'Nov 8', room: 'food', label: 'Weekly shop — supermarket', amount: 104 },
  { date: 'Nov 6', room: 'health', label: 'Dentist check-up', amount: 72 },
  { date: 'Nov 5', room: 'transport', label: 'Parking — city centre', amount: 22 },
  { date: 'Nov 3', room: 'fun', label: 'Streaming & games', amount: 29 },
  { date: 'Nov 1', room: 'housing', label: 'Rent — November', amount: 1450 },
  { date: 'Nov 1', room: 'savings', label: 'Savings transfer', amount: 700 },
];

export const TIPS = [
  { title: 'Pay the Vault first', body: 'Move savings on the 1st, the day the money lands. What is left is what the month may spend — never the other way round.' },
  { title: 'One room at a time', body: 'A budget blown in one room is not a failed month. Shrink the Playroom for a week; the Kitchen does not have to pay for it.' },
  { title: 'Shop with a list, eat the list', body: 'The Kitchen runs over most often. A list, one shop a week and a freezer that gets used beat a second trip every time.' },
  { title: 'Name every dollar a job', body: 'Money with no job drifts to takeaways. Give the leftover a room — usually the Vault — before the month ends.' },
  { title: 'A goal beats a guilt trip', body: 'The Vault is not a punishment, it is a destination: $8,400 by December. Watching the bar fill is the whole point of keeping the house in order.' },
];
