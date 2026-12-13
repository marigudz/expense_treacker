import { useMemo } from 'react';
import { dayLabel, pluralRu } from '../lib/date.js';
import { groupByDate } from '../lib/selectors.js';
import { Card } from '@/components/ui/card';
import ExpenseRow from './ExpenseRow.jsx';

export default function ExpenseList({ expenses, categories, today, onUpdate, onDelete, saving = false }) {
  const categoriesById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );
  const groups = useMemo(() => groupByDate(expenses), [expenses]);

  if (expenses.length === 0) {
    return (
      <Card className="card" role="region" aria-labelledby="list-title">
        <div className="list__head">
          <h2 id="list-title">Траты</h2>
          <span className="list__count">0 записей</span>
        </div>
        <p className="empty">Пока нет трат за этот месяц — добавьте первую в форме.</p>
      </Card>
    );
  }

  return (
    <Card className="card" role="region" aria-labelledby="list-title">
      <div className="list__head">
        <h2 id="list-title">Траты</h2>
        <span className="list__count">
          {expenses.length} {pluralRu(expenses.length, ['запись', 'записи', 'записей'])}
        </span>
      </div>

      <div className="list-body">
        {groups.map((group) => (
          <div className="day-group" key={group.date}>
            <h3 className="day-group__title">{dayLabel(group.date)}</h3>
            <ul className="expense-list">
              {group.items.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  category={categoriesById.get(expense.categoryId)}
                  categories={categories}
                  today={today}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                  saving={saving}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}
