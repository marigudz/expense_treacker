import { MAX_AMOUNT_KOPECKS, MAX_COMMENT_LENGTH } from '../constants.js';
import { isValidISODate } from './date.js';
import { parseAmountToKopecks } from './money.js';

/**
 * Проверка формы траты. Используется и формой добавления, и inline-редактированием.
 * Возвращает { errors, kopecks, valid }.
 */
export function validateExpenseInput(input, { categories, today }) {
  const errors = {};

  const kopecks = parseAmountToKopecks(input.amount);
  if (kopecks === null) {
    errors.amount = 'Введите сумму числом';
  } else if (kopecks <= 0) {
    errors.amount = 'Сумма должна быть больше нуля';
  } else if (kopecks > MAX_AMOUNT_KOPECKS) {
    errors.amount = 'Слишком большая сумма';
  }

  if (!input.categoryId || !categories.some((category) => category.id === input.categoryId)) {
    errors.categoryId = 'Выберите категорию';
  }

  if (!input.date) {
    errors.date = 'Укажите дату';
  } else if (!isValidISODate(input.date)) {
    errors.date = 'Некорректная дата';
  } else if (input.date > today) {
    errors.date = 'Дата не может быть в будущем';
  }

  const comment = String(input.comment ?? '');
  if (comment.length > MAX_COMMENT_LENGTH) {
    errors.comment = `Не больше ${MAX_COMMENT_LENGTH} символов`;
  }

  return { errors, kopecks, valid: Object.keys(errors).length === 0 };
}
