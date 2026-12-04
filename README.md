# Expense & Profit Tracker — small business, BDT

A simple expense and profit tracker for a small business, in taka. Record money in and money out, see each month's income, expenses and profit, break it down by category, and see the last 6 months on a chart. No account, no server — everything is saved in your browser.

Live site (GitHub Pages, once enabled): https://fardin6490.github.io/expense-profit-tracker/

## What it does

- Add a transaction: date, income or expense, category, description, amount (BDT).
- Monthly totals: income, expenses, and profit (which turns red when it is negative).
- Category breakdowns for income and expenses.
- A bar chart of income vs expenses for the last 6 months, drawn with plain canvas — no chart library.
- **Export CSV** — download all transactions.

## How to run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Tests

The monthly totals, category totals and validation are tested in Node (no dependencies):

```bash
node tests/test-logic.js
```

## What I learned

- Grouping transactions by month and category, and keeping the math in whole cents.
- Drawing a simple bar chart on a canvas with no library.
- Why a profit number should be honest when it is negative — red, not hidden.

## Find me

- Portfolio: https://fardin6490.github.io/sm_fardin/
- GitHub: https://github.com/Fardin6490
