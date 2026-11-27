// Home Ledger — router, views and state. One file, one job: turn the data in
// data.js into the four pages (dashboard, transactions, budgets, insights)
// and keep every control working. State lives in localStorage so a household
// can add its own transactions; the sample data is only the starting point.

import {
  HOUSEHOLD,
  CATEGORIES,
  categoryById,
  BUDGETS,
  TRANSACTIONS,
  PAST_MONTHS,
  money,
  money0,
  sumKind,
  spendingByCategory,
  fixedBills,
  monthlySeries,
  savingsTips,
} from './data.js';
import { drawDonut, drawMonthlyBars } from './charts.js';

const STORE_KEY = 'homeledger-v1';
const THEME_KEY = 'homeledger-theme';

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch (e) {
    /* corrupted store: fall through to the sample data */
  }
  return {
    transactions: structuredClone(TRANSACTIONS),
    budgets: { ...BUDGETS },
  };
}

let state = loadState();
function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const view = document.getElementById('view');

function setActiveNav(route) {
  document.querySelectorAll('nav.main a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [name] = hash.split('/');
  return name || '';
}

function render() {
  const r = route();
  setActiveNav(r);
  if (r === 'transactions') renderTransactions();
  else if (r === 'budgets') renderBudgets();
  else if (r === 'insights') renderInsights();
  else renderDashboard();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);

// ---------- Dashboard ----------

function renderDashboard() {
  const tx = state.transactions;
  const income = sumKind(tx, 'income');
  const spent = sumKind(tx, 'expense');
  const saved = income - spent;
  const rate = income > 0 ? (saved / income) * 100 : 0;
  const bills = fixedBills(tx).reduce((s, t) => s + t.amount, 0);
  const leftAfterBills = income - bills;
  const byCat = spendingByCategory(tx);
  const slices = CATEGORIES.map((c) => ({
    label: c.label,
    value: byCat[c.id] || 0,
    color: c.color,
  })).filter((s) => s.value > 0);
  const topCats = [...slices].sort((a, b) => b.value - a.value).slice(0, 5);
  const recent = [...tx].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const series = monthlySeries(tx);

  view.innerHTML = `
    <section class="hero">
      <div class="eyebrow">${esc(HOUSEHOLD.name)} · ${esc(HOUSEHOLD.month)}</div>
      <h1>Every dollar, accounted for.</h1>
      <p>${esc(HOUSEHOLD.members)}. November's money at a glance — what came in, what went out, and what is left after the bills.</p>
    </section>

    <section class="grid cols-4" aria-label="November summary">
      <div class="card stat"><div class="label">Income</div><div class="value">${money(income)}</div><div class="delta">2 paydays · Nov 1 &amp; 15</div></div>
      <div class="card stat"><div class="label">Spending</div><div class="value">${money(spent)}</div><div class="delta">${tx.filter((t) => t.kind === 'expense').length} expenses tracked</div></div>
      <div class="card stat"><div class="label">Saved</div><div class="value">${money(saved)}</div><div class="delta"><b>${rate.toFixed(0)}% of income</b> · target 20%</div></div>
      <div class="card stat"><div class="label">Left after bills</div><div class="value">${money(leftAfterBills)}</div><div class="delta">Bills take ${money(bills)} first</div></div>
    </section>

    <section class="grid cols-2">
      <div class="card">
        <h2>Where November went</h2>
        <p class="sub">Spending by category, ${money(spent)} in all.</p>
        <canvas class="chart" id="donut" role="img" aria-label="Donut chart of spending by category"></canvas>
        <div class="legend">${slices
          .map(
            (s) =>
              `<span><i class="dot" style="background:${s.color}"></i>${esc(s.label)} ${money(s.value)}</span>`,
          )
          .join('')}</div>
      </div>
      <div class="card">
        <h2>Six months: income vs spending</h2>
        <p class="sub">June–November 2026. November is live from your transactions.</p>
        <canvas class="chart" id="bars" role="img" aria-label="Bar chart of income versus spending, June to November 2026"></canvas>
        <p class="small muted">Best month so far: August, ${money(
          PAST_MONTHS[2].income - PAST_MONTHS[2].spending,
        )} saved. Worst: September, ${money(
          PAST_MONTHS[3].income - PAST_MONTHS[3].spending,
        )} saved.</p>
      </div>
    </section>

    <section class="grid cols-2">
      <div class="card">
        <h2>Biggest categories</h2>
        <p class="sub">Housing is the fixed cost; groceries is the one to watch.</p>
        <table>
          <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Left</th></tr></thead>
          <tbody>${topCats
            .map((s) => {
              const cat = CATEGORIES.find((c) => c.label === s.label);
              const target = state.budgets[cat.id] || 0;
              const left = target - s.value;
              return `<tr><td><span class="cat"><i class="dot" style="background:${s.color}"></i>${esc(s.label)}</span></td><td class="num">${money(s.value)}</td><td class="num">${money(target)}</td><td class="num" style="color:${left < 0 ? 'var(--danger)' : 'var(--ok)'};font-weight:600">${left < 0 ? '−' : ''}${money(Math.abs(left))}</td></tr>`;
            })
            .join('')}</tbody>
        </table>
        <p style="margin-top:12px"><a href="#/budgets">See all budgets →</a></p>
      </div>
      <div class="card">
        <h2>Latest transactions</h2>
        <p class="sub">The five most recent entries.</p>
        <table>
          <thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
          <tbody>${recent
            .map(
              (t) =>
                `<tr class="${t.kind}"><td>${esc(t.date.slice(5))}</td><td>${esc(t.name)}</td><td class="num amount">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</td></tr>`,
            )
            .join('')}</tbody>
        </table>
        <p style="margin-top:12px"><a href="#/transactions">All ${tx.length} transactions →</a></p>
      </div>
    </section>`;

  requestAnimationFrame(() => {
    drawDonut(document.getElementById('donut'), slices, money0(spent));
    drawMonthlyBars(document.getElementById('bars'), series);
  });
}

// ---------- Transactions ----------

let txFilter = { q: '', category: 'all', kind: 'all' };

function renderTransactions() {
  const tx = state.transactions;
  const q = txFilter.q.toLowerCase();
  const shown = [...tx]
    .filter(
      (t) =>
        (txFilter.category === 'all' || t.category === txFilter.category) &&
        (txFilter.kind === 'all' || t.kind === txFilter.kind) &&
        (q === '' || t.name.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q)),
    )
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const income = sumKind(shown, 'income');
  const spent = sumKind(shown, 'expense');

  view.innerHTML = `
    <section class="hero">
      <div class="eyebrow">Transactions · ${esc(HOUSEHOLD.month)}</div>
      <h1>${tx.length} transactions, ${money(income)} in, ${money(spent)} out.</h1>
      <p>Search, filter, add your own — everything updates the dashboard and the budgets at once.</p>
    </section>

    <section class="card">
      <div class="toolbar">
        <input type="search" id="f-q" placeholder="Search transactions…" value="${esc(txFilter.q)}" aria-label="Search transactions">
        <select id="f-cat" aria-label="Filter by category">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${txFilter.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
        <select id="f-kind" aria-label="Filter by kind">
          <option value="all">Income + expenses</option>
          <option value="income" ${txFilter.kind === 'income' ? 'selected' : ''}>Income only</option>
          <option value="expense" ${txFilter.kind === 'expense' ? 'selected' : ''}>Expenses only</option>
        </select>
        <span class="muted small">${shown.length} shown</span>
        <span style="flex:1"></span>
        <button class="ghost" id="export-btn" type="button">Export CSV</button>
        <label class="btn ghost" for="import-file" style="cursor:pointer">Import CSV</label>
        <input type="file" id="import-file" accept=".csv,text/csv" hidden>
        <button class="ghost danger" id="reset-btn" type="button">Reset sample data</button>
      </div>

      <form class="add" id="add-form">
        <div><label for="a-date">Date</label><input type="date" id="a-date" value="2026-11-27" required></div>
        <div><label for="a-name">What</label><input type="text" id="a-name" placeholder="e.g. Green Mart groceries" required></div>
        <div><label for="a-cat">Category</label><select id="a-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
        <div><label for="a-kind">Kind</label><select id="a-kind"><option value="expense">Expense</option><option value="income">Income</option></select></div>
        <div><label for="a-amount">Amount ($)</label><input type="number" id="a-amount" min="0.01" step="0.01" placeholder="0.00" required></div>
        <button type="submit">Add</button>
      </form>

      <div style="overflow-x:auto;margin-top:14px">
      <table>
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
          ${shown
            .map(
              (t) => {
                const c = categoryById(t.category);
                return `<tr class="${t.kind}"><td>${esc(t.date)}</td><td>${esc(t.name)}</td><td><span class="cat"><i class="dot" style="background:${c.color}"></i>${esc(c.label)}</span></td><td class="muted">${esc(t.note || '')}</td><td class="num amount">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</td><td><button class="ghost small" type="button" data-del="${t.id}">Delete</button></td></tr>`;
              },
            )
            .join('') || '<tr><td colspan="6" class="empty">Nothing matches — clear the filters or add a transaction.</td></tr>'}
        </tbody>
      </table>
      </div>
    </section>`;

  document.getElementById('f-q').addEventListener('input', (e) => {
    txFilter.q = e.target.value;
    renderTransactions();
    const input = document.getElementById('f-q');
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  document.getElementById('f-cat').addEventListener('change', (e) => {
    txFilter.category = e.target.value;
    renderTransactions();
  });
  document.getElementById('f-kind').addEventListener('change', (e) => {
    txFilter.kind = e.target.value;
    renderTransactions();
  });
  document.getElementById('add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('a-amount').value);
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.transactions.push({
      id: 'u' + Date.now().toString(36),
      date: document.getElementById('a-date').value || '2026-11-27',
      name: document.getElementById('a-name').value.trim(),
      category: document.getElementById('a-cat').value,
      kind: document.getElementById('a-kind').value,
      amount: Math.round(amount * 100) / 100,
      note: 'Added by you',
    });
    saveState();
    renderTransactions();
  });
  view.querySelectorAll('[data-del]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.del);
      saveState();
      renderTransactions();
    }),
  );
  document.getElementById('export-btn').addEventListener('click', exportCsv);
  document.getElementById('import-file').addEventListener('change', importCsv);
  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('Reset to the sample November data? Your added transactions will be removed.')) {
      state = { transactions: structuredClone(TRANSACTIONS), budgets: { ...BUDGETS } };
      saveState();
      renderTransactions();
    }
  });
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function exportCsv() {
  const rows = [['date', 'name', 'category', 'kind', 'amount', 'note']];
  for (const t of [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    rows.push([t.date, t.name, t.category, t.kind, t.amount, t.note || '']);
  }
  const blob = new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], {
    type: 'text/csv',
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'home-ledger-november-2026.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

function importCsv(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const lines = String(reader.result).split(/\r?\n/).filter((l) => l.trim() !== '');
    let added = 0;
    for (const line of lines.slice(1)) {
      const parts = line.split(',').map((p) => p.replace(/^"|"$/g, ''));
      const [date, name, category, kind, amount] = parts;
      const n = parseFloat(amount);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !name || !Number.isFinite(n)) continue;
      state.transactions.push({
        id: 'u' + Date.now().toString(36) + added,
        date,
        name,
        category: CATEGORIES.some((c) => c.id === category) ? category : 'other',
        kind: kind === 'income' ? 'income' : 'expense',
        amount: Math.round(n * 100) / 100,
        note: 'Imported CSV',
      });
      added++;
    }
    saveState();
    renderTransactions();
    alert(added + ' transaction(s) imported.');
  };
  reader.readAsText(file);
}

// ---------- Budgets ----------

function renderBudgets() {
  const byCat = spendingByCategory(state.transactions);
  const totalTarget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = sumKind(state.transactions, 'expense');
  const over = CATEGORIES.filter((c) => (byCat[c.id] || 0) > (state.budgets[c.id] || 0)).length;

  view.innerHTML = `
    <section class="hero">
      <div class="eyebrow">Budgets · ${esc(HOUSEHOLD.month)}</div>
      <h1>Targets vs reality: ${money(totalSpent)} of ${money(totalTarget)} planned.</h1>
      <p>${over === 0 ? 'Every category is inside its target — well done.' : `${over} categor${over === 1 ? 'y is' : 'ies are'} over target. The bars below show where, and by how much.`} Change a target any time; it saves straight away.</p>
    </section>

    <section class="card">
      ${CATEGORIES.map((c) => {
        const spent = byCat[c.id] || 0;
        const target = state.budgets[c.id] || 0;
        const pct = target > 0 ? Math.min(100, (spent / target) * 100) : 0;
        const diff = target - spent;
        return `<div class="budget-row">
          <div class="head"><b><span class="cat"><i class="dot" style="background:${c.color}"></i>${esc(c.label)}</span></b><span><b>${money(spent)}</b> of ${money(target)} · ${pct.toFixed(0)}%</span></div>
          <div class="bar"><i class="${spent > target ? 'over' : ''}" style="width:${pct}%"></i></div>
          ${spent > target ? `<div class="warn">Over by ${money(-diff)} — about ${money(-diff / 4)} a week to claw back.</div>` : `<div class="okline">${money(diff)} left in this category.</div>`}
          <div class="set"><label for="b-${c.id}" class="small muted">Monthly target $</label><input type="number" id="b-${c.id}" min="0" step="1" value="${target}"><button class="ghost small" type="button" data-set="${c.id}">Save target</button></div>
        </div>`;
      }).join('')}
    </section>`;

  view.querySelectorAll('[data-set]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const input = document.getElementById('b-' + btn.dataset.set);
      const v = parseFloat(input.value);
      if (Number.isFinite(v) && v >= 0) {
        state.budgets[btn.dataset.set] = Math.round(v);
        saveState();
        renderBudgets();
      }
    }),
  );
}

// ---------- Insights ----------

function renderInsights() {
  const tx = state.transactions;
  const income = sumKind(tx, 'income');
  const spent = sumKind(tx, 'expense');
  const bills = fixedBills(tx).reduce((s, t) => s + t.amount, 0);
  const leftAfterBills = income - bills;
  const tips = savingsTips(tx, state.budgets);
  const series = monthlySeries(tx);

  view.innerHTML = `
    <section class="hero">
      <div class="eyebrow">Insights · ${esc(HOUSEHOLD.month)}</div>
      <h1>What November is telling you.</h1>
      <p>Every number below is computed from the transactions on this site — change one and the advice changes with it.</p>
    </section>

    <section class="callout">
      <h2>Money left after bills</h2>
      <div class="big">${money(leftAfterBills)}</div>
      <p>Income ${money(income)} minus fixed bills ${money(bills)} (rent, utilities, insurance). That is the pot for food, transport and fun — ${money(leftAfterBills / 4)} a week, roughly.</p>
    </section>

    <section class="grid cols-2">
      <div class="card">
        <h2>Savings tips, from your own spending</h2>
        ${tips.map((t) => `<div class="tip"><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p></div>`).join('')}
      </div>
      <div class="card">
        <h2>Six months at a glance</h2>
        <p class="sub">Income, spending and what stayed in the bank.</p>
        <table>
          <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th></tr></thead>
          <tbody>${series
            .map(
              (m) =>
                `<tr><td>${esc(m.month)}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spending)}</td><td class="num" style="font-weight:700;color:${m.income - m.spending >= 0 ? 'var(--ok)' : 'var(--danger)'}">${money(m.income - m.spending)}</td></tr>`,
            )
            .join('')}</tbody>
        </table>
        <h3 style="margin-top:18px">How the numbers are worked out</h3>
        <p class="small muted">Income and spending are the sums of the transactions listed under Transactions. Fixed bills are the repeating ones — rent, electricity, water, internet, phone and home insurance. Budgets are the targets set on the Budgets page. The savings rate is (income − spending) ÷ income. Sources for the sample figures: World Bank and UN household-spending patterns for a two-earner family; the figures are an example, not a real family's books.</p>
      </div>
    </section>`;

  requestAnimationFrame(() => {
    const bars = document.getElementById('bars');
    if (bars) drawMonthlyBars(bars, series);
  });
}

// ---------- Theme & start ----------

function applyTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('theme-btn').textContent = theme === 'dark' ? '☀ Theme' : '◐ Theme';
}

document.getElementById('theme-btn').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme();
  render();
});

applyTheme();
render();
