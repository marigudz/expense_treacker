import { useState } from 'react';
import { MAX_COMMENT_LENGTH } from '../constants.js';
import { formatKopecks, kopecksToRubles } from '../lib/money.js';
import { validateExpenseInput } from '../lib/validation.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ExpenseRow({ expense, category, categories, today, onUpdate, onDelete, saving = false }) {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(expense.categoryId);
  const [date, setDate] = useState(expense.date);
  const [comment, setComment] = useState(expense.comment);
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const startEditing = () => {
    setAmount(kopecksToRubles(expense.amount));
    setCategoryId(expense.categoryId);
    setDate(expense.date);
    setComment(expense.comment);
    setErrors({});
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setErrors({});
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const { errors: nextErrors, kopecks, valid } = validateExpenseInput(
      { amount, categoryId, date, comment },
      { categories, today },
    );

    setErrors(nextErrors);
    if (!valid) return;

    const saved = await onUpdate(expense.id, {
      amount: kopecks,
      categoryId,
      date,
      comment: comment.trim(),
    });
    if (!saved) return;
    setEditing(false);
  };

  const handleDelete = () => setConfirmOpen(true);

  const handleConfirmDelete = async (event) => {
    event.preventDefault();
    const deleted = await onDelete(expense.id);
    if (deleted) setConfirmOpen(false);
  };

  const categoryName = category?.name ?? expense.categoryName ?? 'без категории';

  if (editing) {
    return (
      <li className="expense expense--editing">
        <form className="expense-edit" onSubmit={handleSave} noValidate>
          <div className="expense-edit__grid">
            <label className="field field--compact">
              <span className="field__label">Сумма, ₽</span>
              <input
                className="input"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                inputMode="decimal"
                maxLength={12}
                autoFocus
                aria-invalid={Boolean(errors.amount)}
              />
              {errors.amount && (
                <span className="field__error" role="alert">
                  {errors.amount}
                </span>
              )}
            </label>

            <div className="field field--compact">
              <label className="field__label" htmlFor={`${expense.id}-category`}>
                Категория
              </label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger
                  id={`${expense.id}-category`}
                  className="input select"
                  aria-invalid={Boolean(errors.categoryId)}
                >
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <label className="field field--compact">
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

            <label className="field field--compact">
              <span className="field__label">Комментарий</span>
              <input
                className="input"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                maxLength={MAX_COMMENT_LENGTH}
                placeholder="Необязательно"
              />
            </label>
          </div>

          <div className="expense-edit__actions">
            <button type="submit" className="button button--small" disabled={saving}>
              {saving ? 'Сохранение…' : 'Сохранить'}
            </button>
            <button type="button" className="link-button" onClick={cancelEditing} disabled={saving}>
              Отмена
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="expense">
      <div className="expense__main">
        <span className="expense__category">{categoryName}</span>
        {expense.comment && <span className="expense__comment">{expense.comment}</span>}
      </div>

      <span className="expense__amount">{formatKopecks(expense.amount)}</span>

      <div className="expense__actions">
        <button type="button" className="link-button" onClick={startEditing} disabled={saving}>
          Изменить
        </button>
        <button
          type="button"
          className="link-button link-button--danger"
          onClick={handleDelete}
          disabled={saving}
        >
          Удалить
        </button>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить трату?</AlertDialogTitle>
            <AlertDialogDescription>
              {formatKopecks(expense.amount)} · {categoryName}. Запись исчезнет из списка и из
              бюджета, отменить это будет нельзя.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction disabled={saving} onClick={handleConfirmDelete}>
              {saving ? 'Удаление…' : 'Удалить'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
