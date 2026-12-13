import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CATEGORIES } from '../src/constants.js';
import { categoryBreakdown, expensesForMonth } from '../src/lib/selectors.js';

const expense = (categoryId, amount, date = '2026-12-13', categoryName) => ({
  categoryId, amount, date, categoryName,
});

test('Статистика суммирует траты категории, рассчитывает доли и сортирует по сумме', () => {
  const expenses = [
    expense('cat_transport', 25000),
    expense('cat_food', 50000),
    expense('cat_food', 25000),
  ];
  assert.deepEqual(categoryBreakdown(expenses, DEFAULT_CATEGORIES), [
    { id: 'cat_food', name: 'Еда', amount: 75000, percent: 75 },
    { id: 'cat_transport', name: 'Транспорт', amount: 25000, percent: 25 },
  ]);
});

test('Статистика за выбранный месяц не учитывает другие месяцы', () => {
  const expenses = [
    expense('cat_food', 10000, '2026-11-30'),
    expense('cat_transport', 20000, '2026-12-01'),
  ];
  assert.deepEqual(categoryBreakdown(expensesForMonth(expenses, '2026-12'), DEFAULT_CATEGORIES), [
    { id: 'cat_transport', name: 'Транспорт', amount: 20000, percent: 100 },
  ]);
});

test('Пустой месяц даёт пустую статистику', () => {
  assert.deepEqual(categoryBreakdown([], DEFAULT_CATEGORIES), []);
});

test('Свои категории и сохранённые названия учитываются даже в другом браузере', () => {
  const categories = [...DEFAULT_CATEGORIES, { id: 'cat_custom', name: 'Книги' }];
  const expenses = [
    expense('cat_custom', 30000),
    expense('cat_old', 10000, '2026-12-13', 'Подарки'),
  ];
  assert.deepEqual(categoryBreakdown(expenses, categories), [
    { id: 'cat_custom', name: 'Книги', amount: 30000, percent: 75 },
    { id: 'cat_old', name: 'Подарки', amount: 10000, percent: 25 },
  ]);
});

test('После изменения и удаления трат статистика пересчитывается, не меняя исходные данные', () => {
  const first = Object.freeze(expense('cat_food', 10000));
  const second = Object.freeze(expense('cat_transport', 10000));
  const expenses = Object.freeze([first, second]);

  assert.equal(categoryBreakdown(expenses, DEFAULT_CATEGORIES)[0].percent, 50);
  const updated = [{ ...first, amount: 30000 }, second];
  assert.equal(categoryBreakdown(updated, DEFAULT_CATEGORIES)[0].percent, 75);
  assert.equal(categoryBreakdown([updated[0]], DEFAULT_CATEGORIES)[0].percent, 100);
  assert.equal(expenses[0].amount, 10000);
});

test('Суммы с копейками не теряют точность', () => {
  const result = categoryBreakdown([
    expense('cat_food', 10),
    expense('cat_food', 20),
    expense('cat_transport', 30),
  ], DEFAULT_CATEGORIES);
  assert.equal(result[0].amount, 30);
  assert.equal(result[0].percent, 50);
  assert.equal(result[1].amount, 30);
});
