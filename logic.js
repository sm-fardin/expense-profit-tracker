// Expense & profit tracker — pure logic, no DOM. Also loaded by tests under Node.
// A transaction: {id, date, type: "income"|"expense", category, description, amount}
// Dates are "YYYY-MM-DD"; months are "YYYY-MM".

function newTransaction(data) {
  var amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount must be above 0");
  if (data.type !== "income" && data.type !== "expense") throw new Error("type must be income or expense");
  if (!data.category || !String(data.category).trim()) throw new Error("category is required");
  if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error("date must be YYYY-MM-DD");
  return {
    id: data.id || ("tx-" + Date.now().toString(36) + Math.floor(Math.random() * 1000)),
    date: data.date,
    type: data.type,
    category: String(data.category).trim(),
    description: String(data.description || "").trim(),
    amount: Math.round(amount * 100) / 100,
  };
}

function monthOf(dateStr) { return dateStr.slice(0, 7); }

function monthlySummary(transactions, month) {
  var income = 0, expenses = 0;
  transactions.forEach(function (t) {
    if (monthOf(t.date) !== month) return;
    if (t.type === "income") income += t.amount;
    else expenses += t.amount;
  });
  return {
    month: month,
    income: Math.round(income * 100) / 100,
    expenses: Math.round(expenses * 100) / 100,
    profit: Math.round((income - expenses) * 100) / 100,
  };
}

function categoryTotals(transactions, type, month) {
  var totals = {};
  transactions.forEach(function (t) {
    if (t.type !== type) return;
    if (month && monthOf(t.date) !== month) return;
    totals[t.category] = Math.round(((totals[t.category] || 0) + t.amount) * 100) / 100;
  });
  return Object.keys(totals).sort(function (a, b) { return totals[b] - totals[a]; })
    .map(function (k) { return { category: k, total: totals[k] }; });
}

function listMonths(transactions) {
  var months = {};
  transactions.forEach(function (t) { months[monthOf(t.date)] = true; });
  return Object.keys(months).sort().reverse();
}

function formatBDT(n) {
  return "৳" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

if (typeof module !== "undefined") {
  module.exports = { newTransaction, monthOf, monthlySummary, categoryTotals, listMonths, formatBDT };
}
