// Expense & profit tracker — DOM wiring. Data lives in localStorage, on this device only.
var KEY = "expense-profit-transactions-v1";
var transactions = load();
var currentMonth = new Date().toISOString().slice(0, 7);

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch (e) { return []; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(transactions)); }
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render() {
  var months = listMonths(transactions);
  var select = document.getElementById("month");
  var current = select.value || currentMonth;
  select.innerHTML = "";
  if (!months.length) {
    var opt = document.createElement("option");
    opt.value = currentMonth;
    opt.textContent = currentMonth;
    select.appendChild(opt);
  }
  months.forEach(function (m) {
    var o = document.createElement("option");
    o.value = m;
    o.textContent = m;
    select.appendChild(o);
  });
  select.value = months.indexOf(current) !== -1 ? current : (months[0] || currentMonth);
  currentMonth = select.value;

  var s = monthlySummary(transactions, currentMonth);
  document.getElementById("m-income").textContent = formatBDT(s.income);
  document.getElementById("m-expenses").textContent = formatBDT(s.expenses);
  var profitEl = document.getElementById("m-profit");
  profitEl.textContent = formatBDT(s.profit);
  profitEl.style.color = s.profit < 0 ? "#a33327" : "";

  var tbody = document.getElementById("rows");
  tbody.innerHTML = "";
  var monthTxs = transactions.filter(function (t) { return monthOf(t.date) === currentMonth; })
    .sort(function (a, b) { return b.date.localeCompare(a.date); });
  document.getElementById("empty").hidden = monthTxs.length > 0;
  monthTxs.forEach(function (t) {
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + t.date + "</td><td>" + t.type + "</td><td>" + esc(t.category) + "</td><td>" + esc(t.description) + "</td><td>" + formatBDT(t.amount) + "</td>";
    var td = document.createElement("td");
    var del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "danger";
    del.addEventListener("click", function () {
      transactions = transactions.filter(function (x) { return x.id !== t.id; });
      save(); render();
    });
    td.appendChild(del);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });

  renderCategories("income");
  renderCategories("expense");
  drawChart();
}

function renderCategories(type) {
  var el = document.getElementById("cat-" + type);
  el.innerHTML = "";
  var cats = categoryTotals(transactions, type, currentMonth);
  if (!cats.length) el.innerHTML = "<li>No " + type + " this month.</li>";
  cats.forEach(function (c) {
    var li = document.createElement("li");
    li.textContent = c.category + ": " + formatBDT(c.total);
    el.appendChild(li);
  });
}

function drawChart() {
  var canvas = document.getElementById("chart");
  var ctx = canvas.getContext("2d");
  var months = listMonths(transactions).slice(0, 6).reverse();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!months.length) {
    ctx.fillStyle = "#6f655a";
    ctx.font = "14px sans-serif";
    ctx.fillText("Add a transaction to see the chart.", 10, 30);
    return;
  }
  var max = 0;
  var data = months.map(function (m) {
    var s = monthlySummary(transactions, m);
    max = Math.max(max, s.income, s.expenses);
    return { month: m, income: s.income, expenses: s.expenses };
  });
  if (max === 0) max = 1;
  var barW = 22, gap = 14;
  var x = 10;
  ctx.font = "12px sans-serif";
  data.forEach(function (d) {
    var ih = Math.round((d.income / max) * 120);
    var eh = Math.round((d.expenses / max) * 120);
    ctx.fillStyle = "#6d7f5e";
    ctx.fillRect(x, 150 - ih, barW, ih);
    ctx.fillStyle = "#c05b2e";
    ctx.fillRect(x + barW + 4, 150 - eh, barW, eh);
    ctx.fillStyle = "#2b2620";
    ctx.fillText(d.month.slice(5), x, 168);
    x += barW * 2 + gap + 16;
  });
  ctx.fillStyle = "#6d7f5e"; ctx.fillText("■ Income", 10, 190);
  ctx.fillStyle = "#c05b2e"; ctx.fillText("■ Expenses", 90, 190);
}

document.getElementById("tx-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var err = document.getElementById("form-error");
  try {
    var t = newTransaction({
      date: document.getElementById("date").value,
      type: document.getElementById("type").value,
      category: document.getElementById("category").value,
      description: document.getElementById("description").value,
      amount: document.getElementById("amount").value,
    });
    transactions.push(t);
    save();
    currentMonth = monthOf(t.date);
    render();
    e.target.reset();
    document.getElementById("date").value = new Date().toISOString().slice(0, 10);
    err.textContent = "";
  } catch (ex) { err.textContent = ex.message; }
});
document.getElementById("month").addEventListener("change", render);
document.getElementById("export").addEventListener("click", function () {
  var lines = ["Date,Type,Category,Description,Amount (BDT)"];
  transactions.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (t) {
    lines.push([t.date, t.type, t.category, t.description, t.amount.toFixed(2)].map(function (v) {
      var s = String(v == null ? "" : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(","));
  });
  var blob = new Blob([lines.join("\n")], { type: "text/csv" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "transactions.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("date").value = new Date().toISOString().slice(0, 10);
render();
