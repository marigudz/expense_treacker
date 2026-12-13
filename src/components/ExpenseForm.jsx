import { useState } from 'react';
import { MAX_CATEGORY_NAME_LENGTH, MAX_COMMENT_LENGTH } from '../constants.js';
import { validateExpenseInput } from '../lib/validation.js';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ExpenseForm({ categories, today, onSubmit, onAddCategory, saving = false }) {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [date, setDate] = useState(today);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});

  const [newCategoryOpen, setNewCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryError, setNewCategoryError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    const { errors: nextErrors, kopecks, valid } = validateExpenseInput(
      { amount, categoryId, date, comment },
      { categories, today },
    );

    setErrors(nextErrors);
    if (!valid) return;

    const saved = await onSubmit({ amount: kopecks, categoryId, date, comment: comment.trim() });
    if (!saved) return;

    setAmount('');
    setComment('');
    setDate(today);
    setErrors({});
    setNewCategoryOpen(false);
    setNewCategoryName('');
    setNewCategoryError('');
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();

    if (!trimmed) {
      setNewCategoryError('Введите название');
      return;
    }
    if (trimmed.length > MAX_CATEGORY_NAME_LENGTH) {
      setNewCategoryError(`Не больше ${MAX_CATEGORY_NAME_LENGTH} символов`);
      return;
    }

    const id = onAddCategory(trimmed);
    setCategoryId(id);
    setNewCategoryName('');
    setNewCategoryError('');
    setNewCategoryOpen(false);
  };

  return (
    <Card className="card" role="region" aria-labelledby="form-title">
      <h2 id="form-title">Новая трата</h2>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field__label">Сумма, ₽</span>
          <input
            className="input"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            inputMode="decimal"
            maxLength={12}
            placeholder="1 240"
            aria-invalid={Boolean(errors.amount)}
          />
          {errors.amount && (
            <span className="field__error" role="alert">
              {errors.amount}
            </span>
          )}
        </label>

        <div className="field">
          <label className="field__label" htmlFor="expense-category">
            Категория
          </label>

          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger
              id="expense-category"
              className="input select"
              aria-invalid={Boolean(errors.categoryId)}
            >
              <SelectValue placeholder="Выберите категорию" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <button
            type="button"
            className="link-button"
            onClick={() => setNewCategoryOpen((open) => !open)}
          >
            {newCategoryOpen ? 'Отменить новую категорию' : '+ своя категория'}
          </button>

          {newCategoryOpen && (
            <div className="new-category">
              <input
                className="input"
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
                maxLength={MAX_CATEGORY_NAME_LENGTH}
                placeholder="Название категории"
                aria-label="Название новой категории"
              />
              <button type="button" className="button button--ghost button--small" onClick={handleAddCategory}>
                Добавить
              </button>
              {newCategoryError && (
                <span className="field__error" role="alert">
                  {newCategoryError}
                </span>
              )}
            </div>
          )}

          {errors.categoryId && (
            <span className="field__error" role="alert">
              {errors.categoryId}
            </span>
          )}
        </div>

        <label className="field">
          <span className="field__label">Дата</span>
          <input
            className="input"
            type="date"
            value={date}
            max={today}
            onChange={(event) => setDate(event.target.value)}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date && (
            <span className="field__error" role="alert">
              {errors.date}
            </span>
          )}
        </label>

        <label className="field">
          <span className="field__label">Комментарий</span>
          <input
            className="input"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={MAX_COMMENT_LENGTH}
            placeholder="Необязательно"
          />
          {errors.comment && (
            <span className="field__error" role="alert">
              {errors.comment}
            </span>
          )}
        </label>

        <div className="expense-form__actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Сохранение…' : 'Добавить трату'}
          </button>
        </div>
      </form>
    </Card>
  );
}
