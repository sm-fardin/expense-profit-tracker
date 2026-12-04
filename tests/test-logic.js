var assert = require("assert");
var L = require("../logic.js");

var txs = [
  L.newTransaction({ date: "2026-12-01", type: "income", category: "Sales", description: "Notebook order", amount: 350 }),
  L.newTransaction({ date: "2026-12-02", type: "income", category: "Services", description: "Data entry work", amount: 500 }),
  L.newTransaction({ date: "2026-12-03", type: "expense", category: "Stock", description: "Bought notebooks", amount: 200 }),
  L.newTransaction({ date: "2026-12-04", type: "expense", category: "Transport", description: "Rickshaw", amount: 60 }),
  L.newTransaction({ date: "2026-11-15", type: "income", category: "Sales", description: "Old sale", amount: 100 }),
];

assert.deepStrictEqual(L.monthlySummary(txs, "2026-12"), { month: "2026-12", income: 850, expenses: 260, profit: 590 });
assert.deepStrictEqual(L.monthlySummary(txs, "2026-11"), { month: "2026-11", income: 100, expenses: 0, profit: 100 });
assert.deepStrictEqual(L.monthlySummary([], "2026-12"), { month: "2026-12", income: 0, expenses: 0, profit: 0 });

assert.deepStrictEqual(L.categoryTotals(txs, "expense", "2026-12"), [
  { category: "Stock", total: 200 },
  { category: "Transport", total: 60 },
]);
assert.deepStrictEqual(L.categoryTotals(txs, "income"), [
  { category: "Sales", total: 450 },
  { category: "Services", total: 500 },
].sort(function (a, b) { return b.total - a.total; }));

assert.deepStrictEqual(L.listMonths(txs), ["2026-12", "2026-11"]);

assert.throws(function () { L.newTransaction({ date: "2026-12-01", type: "income", category: "Sales", amount: 0 }); }, /amount must/);
assert.throws(function () { L.newTransaction({ date: "2026-12-01", type: "gift", category: "Sales", amount: 10 }); }, /type must/);
assert.throws(function () { L.newTransaction({ date: "Dec 1", type: "income", category: "Sales", amount: 10 }); }, /date must/);

console.log("expense-profit-tracker logic: all tests passed");
