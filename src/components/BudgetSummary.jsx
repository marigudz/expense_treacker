import { useState } from 'react';
import { MAX_AMOUNT_KOPECKS } from '../constants.js';
import { pluralRu } from '../lib/date.js';
import { formatKopecks, kopecksToRubles, parseAmountToKopecks } from '../lib/money.js';
import { Card } from '@/components/ui/card';
import ProgressBar from './ProgressBar.jsx';

export default function BudgetSummary({ stats, limit, onSetLimit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const startEditing = () => {
    setDraft(limit > 0 ? kopecksToRubles(limit) : '');
    setError('');
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setError('');
  };

  const submitLimit = (event) => {
    event.preventDefault();
    const kopecks = parseAmountToKopecks(draft);

    if (kopecks === null || kopecks <= 0) {
      setError('Введите сумму больше нуля');
      return;
    }
    if (kopecks > MAX_AMOUNT_KOPECKS) {
      setError('Слишком большая сумма');
      return;
    }

    onSetLimit(kopecks);
    setEditing(false);
    setError('');
  };

  return (
    <Card className="card budget" role="region" aria-labelledby="budget-title">
      <div className="budget__head">
        <h2 id="budget-title">Бюджет</h2>

        {editing ? (
          <form className="limit-form" onSubmit={submitLimit} noValidate>
            <input
              className="input input--limit"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              inputMode="decimal"
              maxLength={12}
              autoFocus
              aria-label="Месячный лимит, рублей"
              aria-invalid={Boolean(error)}
            />
            <button type="submit" className="button button--small">
              Сохранить
            </button>
            <button type="button" className="link-button" onClick={cancelEditing}>
              Отмена
            </button>
            {error && (
              <span className="field__error field__error--inline" role="alert">
                {error}
              </span>
            )}
          </form>
        ) : (
          <button type="button" className="chip" onClick={startEditing}>
            Лимит: <strong>{limit > 0 ? formatKopecks(limit) : 'не задан'}</strong>
            <span className="chip__hint">{limit > 0 ? 'Изменить' : 'Задать'}</span>
          </button>
        )}
      </div>

      <div className="budget__hero">
        <p className="budget__numbers">
          <span className="budget__value">{formatKopecks(stats.spent)}</span>
          {stats.hasLimit && (
            <span className="budget__meta">
              <span className="budget__of">
                {' из '}
                {formatKopecks(limit)}
              </span>
              <span className="budget__sep" aria-hidden="true">
                {' · '}
              </span>
              <span className={`badge badge--${stats.tone}`}>{stats.percent} %</span>
            </span>
          )}
        </p>
      </div>

      {stats.hasLimit ? (
        <>
          <ProgressBar percent={stats.percent} tone={stats.tone} />

          <div className="budget__stats">
            {stats.over > 0 ? (
              <div className="stat stat--over">
                <span className="stat__label">Превышено</span>
                <strong className="stat__value">+{formatKopecks(stats.over)}</strong>
              </div>
            ) : (
              <div className="stat stat--ok">
                <span className="stat__label">Осталось</span>
                <strong className="stat__value">{formatKopecks(stats.remaining)}</strong>
              </div>
            )}

            {stats.perDay !== null && (
              <div className="stat">
                <span className="stat__label">Можно в день</span>
                <strong className="stat__value">≈ {formatKopecks(stats.perDay)}</strong>
                <span className="stat__hint">
                  {stats.daysLeft} {pluralRu(stats.daysLeft, ['день', 'дня', 'дней'])} до конца
                  месяца
                </span>
              </div>
            )}
          </div>
        </>
      ) : (
        <p className="budget__state">
          Лимит не задан — задайте его, чтобы видеть процент расхода.
        </p>
      )}
    </Card>
  );
}
