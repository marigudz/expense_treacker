import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CATEGORIES, MAX_AMOUNT_KOPECKS } from '../src/constants.js';
import { parseAmountToKopecks } from '../src/lib/money.js';
import { validateExpenseInput } from '../src/lib/validation.js';
import { expensesForMonth, totalKopecks, budgetStats } from '../src/lib/selectors.js';

const today = '2026-11-23';
const monthKey = '2026-11';
const context = { categories: DEFAULT_CATEGORIES, today };
const input = { amount: '1 240,50', categoryId: 'cat_food', date: today, comment: 'Тестовая покупка' };

test('Новая трата проходит проверку и уменьшает остаток бюджета', () => {
  const validated = validateExpenseInput(input, context);
  assert.equal(validated.valid, true);
  assert.equal(validated.kopecks, 124050);
  const expenses = [{ amount: 30000, date: today }, { amount: validated.kopecks, date: today }];
  const stats = budgetStats({ limit: 5000000, spent: totalKopecks(expensesForMonth(expenses, monthKey)), monthKey, today });
  assert.equal(stats.spent, 154050);
  assert.equal(stats.remaining, 4845950);
  assert.equal(stats.percent, 3);
});

test('Перерасход отображается как превышение бюджета', () => {
  const stats = budgetStats({ limit: 200000, spent: 244050, monthKey, today });
  assert.equal(stats.over, 44050);
  assert.equal(stats.percent, 122);
  assert.equal(stats.tone, 'over');
  assert.equal(stats.perDay, null);
});

test('Траты другого месяца не влияют на текущий итог', () => {
  const expenses = [{ amount: 10000, date: '2026-10-23' }, { amount: 20000, date: today }];
  assert.equal(totalKopecks(expensesForMonth(expenses, monthKey)), 20000);
});

test('Суммы в копейках считаются без ошибок округления', () => {
  assert.equal(parseAmountToKopecks('0,10') + parseAmountToKopecks('0,20'), 30);
  assert.equal(parseAmountToKopecks('900.50'), 90050);
  assert.equal(parseAmountToKopecks('1,001'), null);
});

test('Нулевая, пустая, отрицательная и слишком большая суммы отклоняются', () => {
  for (const amount of ['0', '', '-1', '10000000,01']) {
    const result = validateExpenseInput({ ...input, amount }, context);
    assert.equal(result.valid, false);
    assert.ok(result.errors.amount);
  }
  assert.equal(validateExpenseInput({ ...input, amount: String(MAX_AMOUNT_KOPECKS / 100) }, context).valid, true);
});

test('Будущая и несуществующая даты, неизвестная категория и длинный комментарий отклоняются', () => {
  for (const [field, value] of [['date', '2026-11-24'], ['date', '2026-02-31'], ['categoryId', 'unknown'], ['comment', 'a'.repeat(121)]]) {
    const result = validateExpenseInput({ ...input, [field]: value }, context);
    assert.equal(result.valid, false);
    assert.ok(result.errors[field]);
  }
});

test('Нулевой лимит не приводит к делению на ноль', () => {
  const stats = budgetStats({ limit: 0, spent: 10000, monthKey, today });
  assert.equal(stats.hasLimit, false);
  assert.equal(stats.percent, null);
  assert.equal(stats.remaining, null);
});
