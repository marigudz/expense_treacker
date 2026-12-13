import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { categoryBreakdown, totalKopecks } from '../lib/selectors.js';
import { formatKopecks } from '../lib/money.js';

const percentFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export default function CategoryStats({ expenses, categories }) {
  const breakdown = useMemo(() => categoryBreakdown(expenses, categories), [expenses, categories]);
  const total = totalKopecks(expenses);

  return (
    <Card className="card category-stats" role="region" aria-labelledby="category-stats-title">
      <div className="list__head category-stats__head">
        <h2 id="category-stats-title">Расходы по категориям</h2>
        <span className="list__count">За выбранный месяц</span>
      </div>
      {breakdown.length === 0 ? (
        <p className="empty">Добавьте трату, чтобы увидеть распределение расходов за этот месяц.</p>
      ) : (
        <>
          <div className="category-stats__total">
            <span>Всего расходов</span>
            <strong>{formatKopecks(total)}</strong>
          </div>
          <ul className="category-stats__list">
            {breakdown.map(({ id, name, amount, percent }) => (
              <li className="category-stats__item" key={id}>
                <div className="category-stats__row">
                  <span className="category-stats__name">{name}</span>
                  <span className="category-stats__values">
                    <strong>{formatKopecks(amount)}</strong>
                    <span className="category-stats__percent">
                      {percent > 0 && percent < 0.1 ? '< 0,1' : percentFormat.format(percent)} %
                    </span>
                  </span>
                </div>
                <div className="category-stats__track" aria-hidden="true">
                  <div className="category-stats__fill" style={{ width: `${percent}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
