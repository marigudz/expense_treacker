import { daysInMonth } from './date.js';

export function expensesForMonth(expenses, monthKey) {
  return expenses
    .filter((expense) => expense.date.slice(0, 7) === monthKey)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return b.createdAt - a.createdAt;
    });
}

export function totalKopecks(expenses) {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

/** Самый ранний месяц с тратами, но не позже текущего. */
export function earliestMonth(expenses, fallbackMonth) {
  return expenses.reduce((earliest, expense) => {
    const month = expense.date.slice(0, 7);
    return month < earliest ? month : earliest;
  }, fallbackMonth);
}

/**
 * Аналитика месяца: итог, остаток, процент освоения лимита и остаток на день.
 * limit === 0 означает «лимит не задан».
 */
export function budgetStats({ limit, spent, monthKey, today }) {
  const hasLimit = limit > 0;
  const percent = hasLimit ? Math.round((spent / limit) * 100) : null;
  const remaining = hasLimit ? limit - spent : null;
  const over = hasLimit ? Math.max(0, spent - limit) : 0;
  const tone = percent === null ? 'muted' : percent > 100 ? 'over' : percent >= 70 ? 'warn' : 'ok';

  const isCurrentMonth = monthKey === today.slice(0, 7);
  let daysLeft = null;
  let perDay = null;

  if (hasLimit && isCurrentMonth) {
    daysLeft = daysInMonth(monthKey) - Number(today.slice(8, 10)) + 1;
    if (remaining > 0) {
      perDay = Math.floor(remaining / daysLeft);
    }
  }

  return { spent, hasLimit, percent, remaining, over, tone, isCurrentMonth, daysLeft, perDay };
}

export function groupByDate(expenses) {
  const groups = new Map();

  for (const expense of expenses) {
    if (!groups.has(expense.date)) groups.set(expense.date, []);
    groups.get(expense.date).push(expense);
  }

  return [...groups.entries()].map(([date, items]) => ({ date, items }));
}

/** Распределение трат выбранного месяца по категориям, суммы в копейках. */
export function categoryBreakdown(expenses, categories) {
  const names = new Map(categories.map(({ id, name }) => [id, name]));
  const totals = new Map();

  for (const expense of expenses) {
    const id = expense.categoryId;
    const existing = totals.get(id);
    if (existing) {
      existing.amount += expense.amount;
    } else {
      totals.set(id, {
        id,
        name: names.get(id) ?? expense.categoryName ?? 'Без категории',
        amount: expense.amount,
      });
    }
  }

  const total = totalKopecks(expenses);
  return [...totals.values()]
    .map((category) => ({
      ...category,
      percent: total > 0 ? (category.amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name, 'ru'));
}
