import {
  DEFAULT_CATEGORIES,
  DEFAULT_LIMIT_KOPECKS,
  MAX_CATEGORY_NAME_LENGTH,
  MAX_COMMENT_LENGTH,
  SCHEMA_VERSION,
  STORAGE_BACKUP_KEY,
  STORAGE_KEY,
} from '../constants.js';
import { isValidISODate } from './date.js';

export function createInitialState() {
  return {
    version: SCHEMA_VERSION,
    monthlyLimit: DEFAULT_LIMIT_KOPECKS,
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    expenses: [],
  };
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidState(value) {
  if (!isObject(value)) return false;
  if (value.version !== SCHEMA_VERSION) return false;
  if (!Number.isInteger(value.monthlyLimit) || value.monthlyLimit < 0) return false;
  if (!Array.isArray(value.categories) || value.categories.length === 0) return false;

  const categoryIds = new Set();
  for (const category of value.categories) {
    if (!isObject(category)) return false;
    if (typeof category.id !== 'string' || !category.id) return false;
    if (typeof category.name !== 'string') return false;
    const name = category.name.trim();
    if (!name || name.length > MAX_CATEGORY_NAME_LENGTH) return false;
    if (categoryIds.has(category.id)) return false;
    categoryIds.add(category.id);
  }

  if (!Array.isArray(value.expenses)) return false;
  for (const expense of value.expenses) {
    if (!isObject(expense)) return false;
    if (typeof expense.id !== 'string' || !expense.id) return false;
    if (!Number.isInteger(expense.amount) || expense.amount <= 0) return false;
    if (!categoryIds.has(expense.categoryId)) return false;
    if (!isValidISODate(expense.date)) return false;
    if (typeof expense.comment !== 'string' || expense.comment.length > MAX_COMMENT_LENGTH) return false;
    if (!Number.isFinite(expense.createdAt)) return false;
  }

  return true;
}

function normalize(state) {
  return {
    version: SCHEMA_VERSION,
    monthlyLimit: state.monthlyLimit,
    categories: state.categories.map((category) => ({
      id: category.id,
      name: category.name.trim(),
      builtin: Boolean(category.builtin),
    })),
    expenses: state.expenses.map((expense) => ({
      id: expense.id,
      amount: expense.amount,
      categoryId: expense.categoryId,
      date: expense.date,
      comment: expense.comment.trim(),
      createdAt: expense.createdAt,
    })),
  };
}

/**
 * Читает состояние из localStorage.
 * warning: null | 'unavailable' | 'corrupted'.
 */
export function loadState() {
  let raw = null;

  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: createInitialState(), warning: 'unavailable' };
  }

  if (!raw) return { state: createInitialState(), warning: null };

  try {
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) throw new Error('invalid state shape');
    return { state: normalize(parsed), warning: null };
  } catch {
    try {
      window.localStorage.setItem(STORAGE_BACKUP_KEY, raw);
    } catch {
      // Резервную копию сохранить не удалось — данные всё равно потеряны.
    }
    return { state: createInitialState(), warning: 'corrupted' };
  }
}

/** true — сохранено, false — запись не удалась (квота / приватный режим). */
export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
