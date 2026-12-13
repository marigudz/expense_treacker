export const STORAGE_KEY = 'expense-tracker:v1';
export const STORAGE_BACKUP_KEY = 'expense-tracker:v1:backup';
export const SCHEMA_VERSION = 1;

// Лимит по умолчанию: 50 000 ₽ (в копейках).
export const DEFAULT_LIMIT_KOPECKS = 5_000_000;

// Верхняя граница суммы траты: 10 000 000 ₽.
export const MAX_AMOUNT_KOPECKS = 1_000_000_000;

export const MAX_COMMENT_LENGTH = 120;
export const MAX_CATEGORY_NAME_LENGTH = 30;

export const DEFAULT_CATEGORIES = [
  { id: 'cat_food', name: 'Еда', builtin: true },
  { id: 'cat_transport', name: 'Транспорт', builtin: true },
  { id: 'cat_home', name: 'Жильё', builtin: true },
  { id: 'cat_health', name: 'Здоровье', builtin: true },
  { id: 'cat_fun', name: 'Развлечения', builtin: true },
  { id: 'cat_shopping', name: 'Покупки', builtin: true },
  { id: 'cat_other', name: 'Прочее', builtin: true },
];
